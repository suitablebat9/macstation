import {readdirSync, readFileSync, existsSync, copyFileSync} from 'node:fs';
import path from 'node:path';
import {execFileSync} from 'node:child_process';

const app=path.resolve(process.argv[2]);
const frameworks=path.join(app,'Contents/Frameworks');
function files(dir:string):string[] {
 return readdirSync(dir,{withFileTypes:true}).flatMap(e=>e.isSymbolicLink()?[]:e.isDirectory()?files(path.join(dir,e.name)):[path.join(dir,e.name)]);
}
function macho(file:string) {
 const data=readFileSync(file); return data.length>=4 && ['cffaedfe','cefaedfe','cafebabe','bebafeca'].includes(data.subarray(0,4).toString('hex'));
}
let repaired=0;
for(let pass=0;pass<8;pass++) {
 let changed=false;
 for(const file of files(app).filter(macho)) {
  const lines=execFileSync('otool',['-L',file],{encoding:'utf8'}).split('\n').filter(l=>l.startsWith('\t'));
  for(const line of lines) {
   const dep=line.trim().split(' (')[0];
   let source:string|undefined;
   if(dep.startsWith('/opt/homebrew/')) source=dep;
   if(dep.startsWith('@rpath/') && !existsSync(path.join(frameworks,dep.slice(7)))) {
    const candidate=path.join('/opt/homebrew/lib',path.basename(dep));
    if(existsSync(candidate)) source=candidate;
    else throw new Error(`Unresolved dependency ${dep} in ${file}`);
   }
   if(source) {
    const framework=source.match(/([^/]+\.framework\/.*)$/)?.[1];
    const dest=path.join(frameworks,framework??path.basename(source));
    if(framework && !existsSync(dest)) throw new Error(`Unbundled framework ${source}`);
    if(!existsSync(dest)) copyFileSync(source,dest);
    const replacement='@executable_path/../Frameworks/'+(framework??path.basename(dest));
    const identity=execFileSync('otool',['-D',file],{encoding:'utf8'}).split('\n')[1]?.trim();
    execFileSync('install_name_tool',identity===dep?['-id',replacement,file]:['-change',dep,replacement,file],{stdio:'pipe'});
    repaired++;changed=true;
   }
  }
 }
 if(!changed) break;
 if(pass===7) throw new Error('Dependency resolution did not converge');
}
const binaries=files(app).filter(macho);
for(const binary of binaries) {
 const architecture=execFileSync('lipo',['-archs',binary],{encoding:'utf8'});
 if(!architecture.includes('arm64')) throw new Error(`No arm64 in ${binary}`);
 const deps=execFileSync('otool',['-L',binary],{encoding:'utf8'});
 if(deps.split('\n').some(l=>l.startsWith('\t/opt/'))) throw new Error(`External dependency in ${binary}`);
}
console.log(JSON.stringify({arm64Binaries:binaries.length,repaired,externalHomebrewDependencies:0}));
