import {dlopen, FFIType, ptr} from 'bun:ffi';
import {resolve} from 'node:path';
import {execFileSync, spawn} from 'node:child_process';
import {writeFileSync} from 'node:fs';
const dir=resolve('work/wpilib-sim/osx/universal/shared');
const hal=dlopen(dir+'/libwpiHal.dylib',{
 HAL_Initialize:{args:[FFIType.i32,FFIType.i32],returns:FFIType.i32},
 HALSIM_SetProgramStarted:{args:[FFIType.i32],returns:FFIType.void},
 HALSIM_GetDriverStationDsAttached:{args:[],returns:FFIType.i32},
 HALSIM_GetDriverStationEnabled:{args:[],returns:FFIType.i32},
 HALSIM_GetDriverStationAutonomous:{args:[],returns:FFIType.i32},
 HALSIM_GetDriverStationTest:{args:[],returns:FFIType.i32},
 HALSIM_GetJoystickAxes:{args:[FFIType.i32,FFIType.ptr],returns:FFIType.void},
 HALSIM_GetJoystickButtons:{args:[FFIType.i32,FFIType.ptr],returns:FFIType.void},
 HALSIM_GetJoystickPOVs:{args:[FFIType.i32,FFIType.ptr],returns:FFIType.void},
});
if(!hal.symbols.HAL_Initialize(500,0)) throw Error('HAL initialization failed');
const socket=dlopen(dir+'/libhalsim_ds_socket.dylib',{HALSIM_InitExtension:{args:[],returns:FFIType.i32}});
if(socket.symbols.HALSIM_InitExtension()!==0) throw Error('DS socket extension failed');
hal.symbols.HALSIM_SetProgramStarted(1);
const domain='com.http-frc-utilities-github-io.QDriverStation';
const previous=execFileSync('defaults',['read',domain,'SettingsWindow.address'],{encoding:'utf8'}).trim();
const previousVirtual=execFileSync('defaults',['read',domain,'VirtualJoystick.enabled'],{encoding:'utf8'}).trim();
execFileSync('defaults',['write',domain,'SettingsWindow.address','-string','127.0.0.1']);
execFileSync('defaults',['write',domain,'VirtualJoystick.enabled','-bool',process.env.SIM_PHYSICAL?'false':'true']);
const executable=process.argv[2]??'/Applications/QDriverStation 2207.app/Contents/MacOS/QDriverStation';
const child=spawn(executable,[],{stdio:['ignore','pipe','pipe']});
let appLog=''; child.stdout.on('data',d=>appLog+=d);child.stderr.on('data',d=>appLog+=d);
const axes=Buffer.alloc(128), buttons=Buffer.alloc(16), povs=Buffer.alloc(32);
const samples:Record<string,unknown>[]=[];
let last='';
let ticks=0;
const timer=setInterval(()=>{
 hal.symbols.HALSIM_GetJoystickAxes(0,ptr(axes));
 hal.symbols.HALSIM_GetJoystickButtons(0,ptr(buttons));
 hal.symbols.HALSIM_GetJoystickPOVs(0,ptr(povs));
 const state={attached:!!hal.symbols.HALSIM_GetDriverStationDsAttached(),enabled:!!hal.symbols.HALSIM_GetDriverStationEnabled(),auto:!!hal.symbols.HALSIM_GetDriverStationAutonomous(),test:!!hal.symbols.HALSIM_GetDriverStationTest(),axesCount:axes.readInt16LE(0),axis0:axes.readFloatLE(4),axis1:axes.readFloatLE(8),buttons:buttons.readUInt32LE(0),buttonCount:buttons[4],povCount:povs.readInt16LE(0)};
 Object.assign(state,{axes:Array.from({length:Math.min(6,state.axesCount)},(_,index)=>axes.readFloatLE(4+index*4))});
 const text=JSON.stringify(state);
 if(text!==last) {console.log(text);samples.push({timeMs:ticks*50,...state});last=text;}
 ticks++;
},50);
let closed=false;
function finish() {
 if(closed)return;closed=true;clearInterval(timer);child.kill('SIGKILL');
 execFileSync('defaults',['write',domain,'SettingsWindow.address','-string',previous]);
 execFileSync('defaults',['write',domain,'VirtualJoystick.enabled','-bool',previousVirtual==='1'?'true':'false']);
 writeFileSync(process.env.SIM_OUTPUT??'work/wpilib-sim-results.json',JSON.stringify({version:'2026.2.1',receiver:'official libhalsim_ds_socket',samples,appLog},null,2));
 process.exit(0);
}
process.on('SIGINT',finish);process.on('SIGTERM',finish);
setTimeout(finish,process.env.SIM_BASELINE?7000:180000);
