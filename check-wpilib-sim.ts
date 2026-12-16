import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import assert from 'node:assert/strict';
const input=JSON.parse(readFileSync(process.argv[2]??'verification/wpilib-2026.2.1/trace.json','utf8'));
assert.equal(input.version,'2026.2.1');
assert.equal(input.receiver,'official libhalsim_ds_socket');
const samples=input.samples;
const checks={
 dsAttached:samples.some((s:any)=>s.attached),
 teleopEnabled:samples.some((s:any)=>s.attached&&s.enabled&&!s.auto&&!s.test),
 autonomousEnabled:samples.some((s:any)=>s.attached&&s.enabled&&s.auto&&!s.test),
 testEnabled:samples.some((s:any)=>s.attached&&s.enabled&&s.test&&!s.auto),
 virtualJoystickCounts:samples.some((s:any)=>s.axesCount===6&&s.buttonCount===10&&s.povCount===1),
 axisInputReceived:samples.some((s:any)=>s.axis1>0.5),
 buttonInputReceived:samples.some((s:any)=>s.buttons===2),
 disableTransitions:samples.filter((s:any,i:number)=>i&&samples[i-1].enabled&&!s.enabled).length>=3,
 finalTimeoutDisabled:samples.at(-2)?.enabled===true&&samples.at(-1)?.enabled===false,
};
for(const [name,passed] of Object.entries(checks)) assert.equal(passed,true,name);
const result={version:input.version,receiver:input.receiver,checks,sampleTransitions:samples.length,
 scope:'Official WPILib DS socket and HAL simulation libraries; no custom UDP emulator or robot hardware. No team robot program was provided.'};
mkdirSync('outputs',{recursive:true});
writeFileSync('outputs/WPILib-2026-simulation-checks.json',JSON.stringify(result,null,2)+'\n');
console.log(JSON.stringify(result,null,2));
