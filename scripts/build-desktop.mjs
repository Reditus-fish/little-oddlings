import {cp,mkdtemp,mkdir,readFile,rename,rm,stat,writeFile,copyFile} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {createHash} from 'node:crypto';
import {spawn} from 'node:child_process';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {parseArgs} from 'node:util';

const root=fileURLToPath(new URL('../',import.meta.url));
const {version}=JSON.parse(await readFile(path.join(root,'package.json'),'utf8'));
const {values,positionals}=parseArgs({allowPositionals:true,options:{
 platform:{type:'string',default:process.platform},arch:{type:'string'},zip:{type:'boolean'}
}});
if(positionals.length>1)throw new Error('Expected one optional output folder.');
const output=path.resolve(positionals[0]||path.join(root,'desktop-dist'));
const runtime={
 version:'45.4.1',
 hashes:{
  'win32-x64':'2ba6223afa9121f42831fefe92c434334907540165294fc56697449d12e7cfe9',
  'win32-arm64':'5ad2f09093cba71ad7dc8ddb2ef7261978c9130aa07e492556efe802f6ca74e9'
 }
};

function run(command,args){
 return new Promise((resolve,reject)=>{
  const child=spawn(command,args,{stdio:'inherit'});
  child.once('error',reject);
  child.once('exit',code=>code===0?resolve():reject(new Error(`${command} exited with code ${code}`)));
 });
}

async function resourcesAt(resources){
 await mkdir(path.join(resources,'pet'),{recursive:true});
 const modules=[
  ['public/pet/stay.js',['createStayIdle','stepStayIdle','stayTouch']],
  ['public/pet/invitation.js',['toyArt','toyPose','installToyInvitation']],
  ['public/core/content.js',['PERSONALITIES','PATTERNS','JOBS','OBJECTS','AMBIENT_LINES']],
  ['public/core/game.js',['createState','act','advance','validState','migrateState','snackFriends']],
  ['public/cartoon.js',['cartoonCreatureSVG']],
  ['public/pet/fortune.js',['drawFortune','mountFortune']],
  ['public/pet/emotion.js',['petEmotion','emotionEffectSVG']],
  ['public/pet/chase.js',['createChase','stepChase','installPointerPlay']],
  ['public/pet/eggs.js',['EGG_FOR_FRIEND','FIZZY_BEAD','createEgg','renderEggSVG']],
  ['public/pet/snack.js',['snackSVG','snackFace','installSnackToy']],
  ['public/pet/cursor.js',['creatureCursorSVG','installCreatureCursor']],
  ['public/pet/voice.js',['SOUND_KINDS','makeSound','createVoice']]
 ];
 let bundle='';
 for(const [file,exports] of modules){
  let source=await readFile(path.join(root,file),'utf8');source=source.replace(/^import .*;\s*$/gm,'').replace(/^export \{[^\n]*$/gm,'').replace(/\bexport (const|function|class) /g,'$1 ');
  bundle+=`const {${exports.join(',')}}=(()=>{\n${source}\nreturn {${exports.join(',')}};})();\n`;
 }
 bundle+='(()=>{\n'+(await readFile(path.join(root,'public/pet/pet.js'),'utf8')).replace(/^import .*;\s*$/gm,'')+'\n})();';
 await writeFile(path.join(resources,'desktop-bundle.js'),bundle);
 const html=(await readFile(path.join(root,'public/pet.html'),'utf8')).replace('<script type="module" src="./pet/pet.js"></script>','<script src="./desktop-bundle.js"></script>');
 await writeFile(path.join(resources,'pet.html'),html);
 await copyFile(path.join(root,'public/pet/pet.css'),path.join(resources,'pet/pet.css'));
 await copyFile(path.join(root,'LICENSE'),path.join(resources,'LICENSE'));
}

async function buildMac(){
 if(process.platform!=='darwin')throw new Error('The macOS build requires macOS and the Xcode Command Line Tools.');
 if(values.arch&&values.arch!=='universal')throw new Error('The macOS build always targets both Apple Silicon and Intel.');
 const app=path.join(output,'Little Oddlings.app');
 const contents=path.join(app,'Contents');
 const bin=path.join(contents,'MacOS');
 await mkdir(bin,{recursive:true});
 await resourcesAt(path.join(contents,'Resources'));
 const minVersion='13.0';
 await writeFile(path.join(contents,'Info.plist'),`<?xml version="1.0" encoding="UTF-8"?>
<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">
<plist version="1.0"><dict>
<key>CFBundleExecutable</key><string>LittleOddlings</string>
<key>CFBundleIdentifier</key><string>io.kelvin0110.littleoddlings</string>
<key>CFBundleName</key><string>Little Oddlings</string>
<key>CFBundleVersion</key><string>${version}</string>
<key>CFBundleShortVersionString</key><string>${version}</string>
<key>CFBundlePackageType</key><string>APPL</string>
<key>LSMinimumSystemVersion</key><string>${minVersion}</string>
<key>LSUIElement</key><true/>
<key>NSHighResolutionCapable</key><true/>
<key>NSAppTransportSecurity</key><dict><key>NSAllowsLocalNetworking</key><true/></dict>
</dict></plist>`);
 const archs=['arm64','x86_64'];
 const scratch=await mkdtemp(path.join(output,'.mac-build-'));
 const slices=archs.map(arch=>path.join(scratch,arch));
 try{
  const results=await Promise.allSettled(archs.map((arch,index)=>run('swiftc',[
   '-parse-as-library','-swift-version','5','-target',`${arch}-apple-macos${minVersion}`,
   '-module-cache-path',path.join(output,'.module-cache',arch),
   '-framework','AppKit','-framework','WebKit',
   path.join(root,'desktop/PetApp.swift'),'-o',slices[index]
  ])));
  for(const result of results)if(result.status==='rejected')throw result.reason;
  await run('lipo',['-create',...slices,'-output',path.join(bin,'LittleOddlings')]);
  await run('codesign',['--force','--sign','-','--timestamp=none',app]);
 }finally{
  await rm(scratch,{recursive:true,force:true});
 }
 if(values.zip){
  await run('ditto',['-c','-k','--sequesterRsrc','--keepParent',app,
   path.join(output,`Little-Oddlings-v${version}-macOS-universal.zip`)]);
 }
 console.log(app);
}

async function verifyArchive(file,expected){
 const hash=createHash('sha256');
 for await(const chunk of createReadStream(file))hash.update(chunk);
 if(hash.digest('hex')!==expected)throw new Error(`Electron checksum mismatch for ${file}`);
}

async function buildWindows(){
 const arch=values.arch||(process.arch==='arm64'?'arm64':'x64');
 const target=`win32-${arch}`;
 const expected=runtime.hashes[target];
 if(!expected)throw new Error('Windows architecture must be x64 or arm64.');
 const artifact=`electron-v${runtime.version}-${target}.zip`;
 const cache=process.env.ODDLINGS_ELECTRON_CACHE||path.join(output,'.electron-cache');
 await mkdir(cache,{recursive:true});
 const archive=path.join(cache,artifact);
 const scratch=await mkdtemp(path.join(output,'.windows-build-'));
 const basename=`Little-Oddlings-Windows-${arch}`;
 const folder=path.join(output,basename);
 try{
  const cached=await stat(archive).catch(error=>{
   if(error.code!=='ENOENT')throw error;
   return null;
  });
  if(!cached){
   const download=path.join(scratch,artifact);
   const url=`https://github.com/electron/electron/releases/download/v${runtime.version}/${artifact}`;
   await run(process.platform==='win32'?'curl.exe':'curl',['-fL','--retry','2',url,'-o',download]);
   await verifyArchive(download,expected);
   await copyFile(download,archive);
  }else await verifyArchive(archive,expected);
  const staged=path.join(scratch,basename);
  await mkdir(staged);
  const tar=process.platform==='win32'?'tar.exe':'tar';
  await run(tar,['-xf',archive,'-C',staged]);
  const app=path.join(staged,'resources','app');
  await cp(path.join(root,'desktop/windows'),app,{recursive:true});
  await resourcesAt(path.join(app,'pet-resources'));
  await writeFile(path.join(app,'package.json'),JSON.stringify({name:'little-oddlings',version,main:'main.cjs'}));
  await rename(path.join(staged,'electron.exe'),path.join(staged,'Little Oddlings.exe'));
  await rm(path.join(staged,'resources','default_app.asar'),{force:true});
  await rm(folder,{recursive:true,force:true});
  await rename(staged,folder);
  if(values.zip){
   const zip=path.join(output,`Little-Oddlings-v${version}-Windows-${arch}.zip`);
   await run(tar,['-a','-cf',zip,'-C',output,basename]);
  }
 }finally{
  await rm(scratch,{recursive:true,force:true});
 }
 console.log(path.join(folder,'Little Oddlings.exe'));
}

await mkdir(output,{recursive:true});
if(values.platform==='darwin')await buildMac();
else if(values.platform==='win32')await buildWindows();
else throw new Error('Supported desktop targets are macOS and Windows.');
