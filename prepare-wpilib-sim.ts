import {existsSync,mkdirSync} from 'node:fs';
import {homedir} from 'node:os';
import {join,resolve} from 'node:path';
import {execFileSync} from 'node:child_process';

const version='2026.2.1';
const root=process.env.WPILIB_ROOT??join(homedir(),'wpilib','2026');
const output=resolve('work/wpilib-sim');
const artifacts=[
 ['hal','hal-cpp'],
 ['halsim','halsim_ds_socket'],
 ['wpiutil','wpiutil-cpp'],
 ['wpinet','wpinet-cpp'],
];
const archives=artifacts.map(([group,name])=>join(root,'maven/edu/wpi/first',group,name,version,`${name}-${version}-osxuniversal.zip`));
for(const archive of archives) if(!existsSync(archive)) throw Error(`Missing WPILib artifact: ${archive}. Install WPILib ${version}, or set WPILIB_ROOT.`);
mkdirSync(output,{recursive:true});
for(const archive of archives) execFileSync('unzip',['-oq',archive,'-d',output]);
console.log(`Prepared official WPILib ${version} simulation libraries in ${output}`);
