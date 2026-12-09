import assert from 'node:assert/strict';
import { mkdir, writeFile } from 'node:fs/promises';
import { preview } from 'astro';
import { chromium, firefox, webkit } from 'playwright';
import AxeBuilder from '@axe-core/playwright';
import validator from 'gltf-validator';

const sizes = [[1440,900],[1920,1080],[1280,800],[768,1024],[390,844],[360,800]];
const output = 'verificacao';
await mkdir(output + '/capturas', { recursive: true });
const problems = [];
const passes = [];
const server = await preview({ server: {host:'127.0.0.1',port:4387}, logLevel:'error' });
const url = 'http://127.0.0.1:' + server.port;
let browser;
function watch(page) {
  page.on('pageerror',error=>problems.push(String(error)));
  page.on('console',message=>{ if(message.type()==='error') problems.push(message.text()); });
  page.on('response',response=>{ if(response.status()>=400) problems.push(response.status()+' '+response.url()); });
  page.on('request',request=>assert.equal(new URL(request.url()).origin,url));
}
async function settle(page) {
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
  });
}
async function shot(page,name) {
  await settle(page);
  await page.screenshot({path:output+'/capturas/'+name+'.png'});
}
async function consistentWidth(page) {
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'Overflow horizontal');
}
try {
  browser = await chromium.launch();
  for (const [width,height] of sizes) {
    const ctx = await browser.newContext({viewport:{width,height}});
    const page = await ctx.newPage();
    watch(page);
    await page.goto(url);
    await settle(page);
    assert.equal(await page.locator('html.enhanced').count(),1);
    await consistentWidth(page);
    await shot(page,'inicio-'+width+'x'+height);
    if (width===1440 || width===390) {
      const {violations}=await new AxeBuilder({page}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze();
      assert.deepEqual(violations.map(v=>({id:v.id,nodes:v.nodes.map(n=>n.target)})),[]);
      passes.push('axe-core WCAG A/AA (2.0 e 2.1), '+width+' px — zero violações detectadas na página inicial.');
    }
    await page.getByRole('link',{name:'Conheça a coleção'}).click();
    assert.equal(new URL(page.url()).hash,'#colecao');
    for(const id of ['fluir','essencia','manto','essencia','fluir']) {
      await page.locator('[data-select="'+id+'"]').click();
      await settle(page);
      assert.equal(await page.locator('[aria-current]').getAttribute('data-select'),id);
      const contained = await page.locator('.scene-'+id+' .bottle').evaluate(el => {
        const bottle=el.getBoundingClientRect(), stage=el.parentElement.getBoundingClientRect();
        return bottle.top >= stage.top && bottle.bottom <= stage.bottom;
      });
      assert(contained,'Embalagem completa no palco: '+id+' / '+width);
      await page.locator('#'+id+' summary').click();
      assert(await page.locator('#'+id+' details').evaluate(el=>el.open));
      await page.locator('#'+id+' summary').click();
      await consistentWidth(page);
      if([1440,390].includes(width)) await shot(page,id+'-'+width);
    }
    // Sample between resting states, then reverse to exactly the same scroll coordinate.
    const bounds=await page.locator('.chapter').evaluateAll(els=>els.map(el=>el.offsetTop));
    const target=bounds[0]+.77*(bounds[1]-bounds[0])-await page.locator('.product-nav').evaluate(el=>el.offsetHeight);
    async function opacityAt(y) {
      await page.evaluate(pos=>scrollTo(0,pos),y);
      await settle(page);
      return page.locator('.scene-essencia').evaluate(el=>Number(getComputedStyle(el).opacity));
    }
    const intermediate=await opacityAt(target);
    assert(intermediate>0 && intermediate<1,'Composição intermediária');
    if(width===1440 || width===390) await shot(page,'transicao-'+width);
    await page.mouse.wheel(0,150);
    await page.waitForFunction(y=>scrollY>y+30,target);
    await page.mouse.wheel(0,-150);
    await page.waitForFunction(y=>scrollY<y+30,target);
    await opacityAt(bounds[2]);
    assert.equal(await opacityAt(target),intermediate,'Reversibilidade');
    {
      for(const id of ['texturas','ritual','sobre']) {
        await page.locator('#'+id).evaluate(el=>el.scrollIntoView());
        await settle(page);
        if (width===1440 || width===390) await shot(page,id+'-'+width);
      }
    }
    const invalid=await page.locator('a[href^="#"]').evaluateAll(els=>els.map(el=>el.hash.slice(1)).filter(id=>!document.getElementById(id)));
    assert.deepEqual(invalid,[]);
    await page.locator('img').evaluateAll(els=>Promise.all(els.map(el=>{ el.loading='eager'; return el.decode(); })));
    if(width===390) {
      await page.evaluate(()=>scrollTo(0,0));
      const menu=page.locator('.menu summary');
      await menu.focus();
      await page.keyboard.press('Enter');
      assert(await page.locator('.menu').evaluate(el=>el.open));
      await page.keyboard.press('Escape');
      assert.equal(await page.locator('.menu').evaluate(el=>el.open),false);
      await menu.click();
      await page.locator('.menu a[href="#ritual"]').click();
      assert.equal(new URL(page.url()).hash,'#ritual');
      assert.equal(await page.locator('.menu').evaluate(el=>el.open),false);
      await page.goto(url+'/#essencia');
      await settle(page);
      assert.equal(await page.locator('[aria-current]').getAttribute('data-select'),'essencia');
      await page.setViewportSize({width:1280,height:800});
      await settle(page);
      assert.equal(await page.locator('[aria-current]').getAttribute('data-select'),'essencia');
      await consistentWidth(page);
      await page.locator('[data-select="manto"]').click();
      await settle(page);
      assert.equal(await page.locator('[aria-current]').getAttribute('data-select'),'manto');
    }
    await ctx.close();
    passes.push(width+' × '+height+' — primeira dobra, âncoras, embalagens, fichas, reversibilidade e largura.');
  }
  for(const mode of ['movimento reduzido','JavaScript desativado']) {
    const ctx=await browser.newContext({viewport:{width:390,height:844},javaScriptEnabled:mode!=='JavaScript desativado',reducedMotion:mode==='movimento reduzido'?'reduce':'no-preference'});
    const page=await ctx.newPage();watch(page);
    await page.goto(url);
    await page.keyboard.press('Tab');
    assert(await page.locator('.skip').evaluate(el=>el===document.activeElement));
    await page.keyboard.press('Enter');
    assert.equal(new URL(page.url()).hash,'#principal');
    for(const id of ['fluir','essencia','manto']) {
      await page.locator('[data-select="'+id+'"]').click();
      assert(await page.locator('#'+id+' .fallback-product').isVisible());
      await page.locator('#'+id+' summary').focus();
      await page.keyboard.press('Enter');
      assert(await page.locator('#'+id+' details').evaluate(el=>el.open));
    }
    await ctx.close();passes.push(mode+' — link de salto, três produtos, fichas nativas por teclado.');
  }
  const modelPage=await browser.newPage();
  await modelPage.goto(url);
  for(const id of ['fluir','essencia','manto']) {
    await modelPage.locator('[data-select="'+id+'"]').click();
    await modelPage.locator('#'+id+' summary').click();
    const link=modelPage.locator('#'+id+' .model-link');
    const downloadEvent=modelPage.waitForEvent('download');
    await link.click();
    const download=await downloadEvent;
    assert.equal(download.suggestedFilename(),id+'.glb');
    const href=await link.getAttribute('href');
    const response=await modelPage.request.get(new URL(href,url).href);
    assert(response.ok());
    const report=await validator.validateBytes(await response.body());
    assert.equal(report.issues.numErrors+report.issues.numWarnings,0);
  }
  await modelPage.close();
  passes.push('Três downloads GLB e validação glTF 2.0 — zero erros e zero avisos.');
  for(const engine of [firefox,webkit]) {
    const other=await engine.launch();
    try {
      const mobile=await other.newPage({viewport:{width:390,height:844},hasTouch:true});
      watch(mobile);
      await mobile.goto(url);
      await mobile.locator('.menu summary').tap();
      await mobile.locator('.menu a[href="#colecao"]').tap();
      await mobile.locator('[data-select="essencia"]').tap();
      await settle(mobile);
      assert.equal(await mobile.locator('[aria-current]').getAttribute('data-select'),'essencia');
      await mobile.locator('#essencia summary').tap();
      assert(await mobile.locator('#essencia details').evaluate(el=>el.open));
      await consistentWidth(mobile);
      passes.push(engine.name()+' '+other.version()+' — menu, seleção e ficha com toque simulado.');
    } finally { await other.close(); }
  }
  assert.deepEqual(problems,[]);
  passes.push('Menu móvel com Enter e Escape, seleção de link no menu, link direto e redimensionamento.');
  passes.push('Sem erros de console, exceções de página, respostas HTTP 4xx/5xx ou solicitações a domínios externos nos fluxos testados.');
  await writeFile(output+'/resultado.json',JSON.stringify({navegador:'Chromium '+browser.version(),resolucoes:sizes,verificacoes:passes},null,2));
  console.log(passes.join('\n'));
} finally {
  await browser?.close();
  await server.stop();
}
