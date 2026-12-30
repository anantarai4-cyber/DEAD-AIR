import { chromium } from 'playwright';
import fs from 'node:fs';
const errors=[];
fs.mkdirSync('artifacts',{recursive:true});
const browser=await chromium.launch({headless:true,args:['--use-gl=angle','--use-angle=swiftshader']});
const page=await browser.newPage({viewport:{width:1440,height:900},deviceScaleFactor:1});
page.on('pageerror',e=>errors.push(e.message));
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())});
try{
  await page.goto('http://127.0.0.1:4173/three-preview.html',{waitUntil:'domcontentloaded',timeout:30000});
  await page.waitForSelector('#menu:not(.hidden)',{timeout:60000});
  await page.waitForSelector('#stage canvas',{timeout:10000});
  await page.screenshot({path:'artifacts/mission1-menu.png',fullPage:true});
  await page.locator('#start').click();
  await page.waitForSelector('#hud:not(.hidden)',{timeout:10000});
  await page.waitForTimeout(1200);
  await page.screenshot({path:'artifacts/mission1-in-game.png',fullPage:true});
  await page.keyboard.down('KeyW');
  await page.waitForTimeout(700);
  await page.keyboard.up('KeyW');
  await page.keyboard.press('KeyF');
  await page.keyboard.press('KeyC');
  await page.keyboard.press('KeyC');
  await page.waitForTimeout(300);
  if(errors.length)throw new Error('Browser console errors: '+errors.join(' | '));
  console.log('PASS: Three.js loaded, gas-station scene rendered, start flow and keyboard controls ran.');
}catch(e){
  await page.screenshot({path:'artifacts/mission1-failure.png',fullPage:true}).catch(()=>{});
  console.error(e);
  process.exitCode=1;
}finally{await browser.close()}
