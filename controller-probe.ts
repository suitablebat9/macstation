import {dlopen,FFIType,CString,ptr} from 'bun:ffi';
const file=process.argv.slice(2).find(arg=>!arg.startsWith('--'))??'/Applications/QDriverStation 2207.app/Contents/Frameworks/libSDL2-2.0.0.dylib';
const {symbols:s}=dlopen(file,{
 SDL_SetHint:{args:[FFIType.ptr,FFIType.ptr],returns:FFIType.i32},
 SDL_Init:{args:[FFIType.u32],returns:FFIType.i32},
 SDL_NumJoysticks:{args:[],returns:FFIType.i32},
 SDL_JoystickNameForIndex:{args:[FFIType.i32],returns:FFIType.ptr},
 SDL_IsGameController:{args:[FFIType.i32],returns:FFIType.i32},
 SDL_GetError:{args:[],returns:FFIType.ptr},
 SDL_Quit:{args:[],returns:FFIType.void},
});
if(process.argv.includes('--native-hid')) s.SDL_SetHint(ptr(Buffer.from('SDL_JOYSTICK_MFI\0')),ptr(Buffer.from('0\0')));
const init=s.SDL_Init(0x2200);
await new Promise(r=>setTimeout(r,1000));
const count=s.SDL_NumJoysticks();
console.log(JSON.stringify({library:file,init,count,error:String(new CString(s.SDL_GetError())),devices:Array.from({length:Math.max(count,0)},(_,index)=>({index,name:String(new CString(s.SDL_JoystickNameForIndex(index))),gameController:!!s.SDL_IsGameController(index)}))},null,2));
s.SDL_Quit();
