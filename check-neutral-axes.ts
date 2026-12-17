import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
const trace=JSON.parse(readFileSync(process.argv[2],'utf8'));
const ready=trace.samples.filter((s:any)=>s.attached&&s.axesCount===6);
assert(ready.length,'Physical controller data must reach HAL');
assert(trace.samples.every((s:any)=>!s.enabled),'Must remain disabled');
for(const sample of ready) assert.deepEqual(sample.axes,[0,0,0,0,0,0],'Untouched Xbox sticks and triggers must all be neutral');
console.log('PASS: all six untouched Xbox-layout axes are zero in WPILib HAL; disabled throughout.');
