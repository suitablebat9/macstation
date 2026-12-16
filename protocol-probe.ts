import dgram from 'node:dgram';
import { spawn, execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';

// Runs only against loopback. It never enables or targets a physical robot.
const executable = process.argv[2];
if (!executable) throw new Error('Pass the QDriverStation executable');
const domain = 'com.http-frc-utilities-github-io.QDriverStation';
const old = execFileSync('defaults', ['read', domain, 'SettingsWindow.address'], {encoding:'utf8'}).trim();
const oldVirtual = execFileSync('defaults', ['read', domain, 'VirtualJoystick.enabled'], {encoding:'utf8'}).trim();
execFileSync('defaults', ['write', domain, 'SettingsWindow.address', '-string', '127.0.0.1']);
execFileSync('defaults', ['write', domain, 'VirtualJoystick.enabled', '-bool', 'true']);
const udp = dgram.createSocket('udp4');
await new Promise<void>((resolve,reject) => {udp.once('error',reject);udp.bind(1110,'127.0.0.1',resolve);});
let packets = 0, datePacket: Buffer | undefined, joystickValid = false;
let answer = true;
let validAnswers = false;
const intervals: number[] = [];
let last = 0;
udp.on('message', packet => {
  packets++;
  const now = performance.now(); if(last) intervals.push(now-last); last=now;
  if(packet.length < 6 || packet[2] !== 1 || (packet[3] & 4)) throw new Error('Invalid header or unexpectedly enabled');
  if(packet.length > 6 && (!datePacket || packet[7] === 15)) datePacket = Buffer.from(packet);
  for(let offset=6;offset+1<packet.length;) {
    const size=packet[offset]; if(size<1 || offset+size+1>packet.length) break;
    if(packet[offset+1]===12) {
      const axes=packet[offset+2]; const buttonIndex=offset+3+axes;
      const count=packet[buttonIndex]; const povIndex=buttonIndex+1+Math.ceil(count/8);
      joystickValid = povIndex+1+packet[povIndex]*2 === offset+size+1;
    }
    offset+=size+1;
  }
  if(answer) {
    const response = validAnswers
      ? Buffer.from([packet[0],packet[1],1,0,0x20,12,128,0x81])
      : packets%2
        ? Buffer.from([packet[0],packet[1],1,0,0x20,12,128])
        : Buffer.from([packet[0],packet[1],2,0,0x20,12,128,0]);
    udp.send(response,1150,'127.0.0.1');
  }
});
let output = '';
const child = spawn(executable, [], {stdio:['ignore','pipe','pipe']});
child.stdout.on('data',d=>output+=d); child.stderr.on('data',d=>output+=d);
child.on('error',error=>output+=`Launch error: ${error.message}\n`);
child.on('exit',(code,signal)=>output+=`Process exit: ${code}, signal: ${signal}\n`);
const delay = (ms:number)=>new Promise(r=>setTimeout(r,ms));
let result: Record<string,unknown> = {};
try {
 await delay(3000);
 const acceptedShortPacket = output.includes('Robot communications set to true');
 validAnswers=true;
 await delay(process.env.PROBE_HOLD ? 30000 : 3500);
 answer=false;
 await delay(1800);
 const errors: string[]=[];
 if(acceptedShortPacket) errors.push('Accepted truncated or wrong-version status');
 if(packets < 100) errors.push(`Only ${packets} packets received`);
 if(!joystickValid) errors.push('No correctly framed joystick tag');
 if(!output.includes('Robot communications set to true')) errors.push('No connected event');
 if(!output.includes('Robot code status set to true')) errors.push('No robot code event');
 if(!output.includes('Robot communications set to false')) errors.push('No disconnect event');
 const tags: {id:number, hex:string}[]=[];
 if(!datePacket) errors.push('No requested date response');
 else {
   let offset=6;
   while(offset < datePacket.length) {
    const size=datePacket[offset];
    if(size < 1 || offset+size+1 > datePacket.length) {errors.push('Malformed tag framing');break;}
    tags.push({id:datePacket[offset+1],hex:datePacket.subarray(offset+2,offset+size+1).toString('hex')});
    offset+=size+1;
   }
   const date=tags.find(t=>t.id===15);
   if(!date) errors.push('Missing date tag');
   else {
    const value=Buffer.from(date.hex,'hex'); const current=new Date();
    if(value.length!==10 || value[9]!==current.getUTCFullYear()-1900 || value[8]!==current.getUTCMonth() || value[7]!==current.getUTCDate()) errors.push('Incorrect date payload');
   }
   if(!tags.some(t=>t.id===16)) errors.push('Missing timezone tag');
 }
 result={packets,joystickValid,averageIntervalMs:intervals.reduce((a,b)=>a+b,0)/intervals.length,tags,errors,log:output};
 console.log(JSON.stringify(result,null,2));
 process.exitCode=errors.length?1:0;
} finally {
 child.kill('SIGKILL'); udp.close();
 await delay(300);
 execFileSync('defaults',['write',domain,'SettingsWindow.address','-string',old]);
 execFileSync('defaults',['write',domain,'VirtualJoystick.enabled','-bool',oldVirtual==='1'?'true':'false']);
 if(process.env.PROBE_OUTPUT) writeFileSync(process.env.PROBE_OUTPUT,JSON.stringify(result,null,2));
}
