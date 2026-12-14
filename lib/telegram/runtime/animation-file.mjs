// Accept only bounded, non-interlaced GIF89a exports from the card renderer.
export function validAnimation(b){
 if(b.length<800||b.length>6000000||b.toString('ascii',0,6)!=='GIF89a')return false;
 const w=b.readUInt16LE(6),h=b.readUInt16LE(8);if(!w||!h||w>600||h>750||b[10]!==0xf7)return false;
 let p=781,frames=0,duration=0;const blocks=()=>{while(p<b.length){const n=b[p++];if(!n)return true;p+=n;if(p>b.length)return false;}return false;};
 while(p<b.length){const type=b[p++];if(type===0x3b)return p===b.length&&frames>0&&frames<=30&&duration<=1000;
  if(type===0x21){const label=b[p++];if(label===0xf9){if(p+6>b.length||b[p]!==4||b[p+5]!==0)return false;duration+=b.readUInt16LE(p+2);p+=6;}else if(label===0xff){if(b[p++]!==11||b.toString('ascii',p,p+11)!=='NETSCAPE2.0')return false;p+=11;if(!blocks())return false;}else return false;
  }else if(type===0x2c){if(p+10>b.length||b.readUInt16LE(p)!==0||b.readUInt16LE(p+2)!==0||b.readUInt16LE(p+4)!==w||b.readUInt16LE(p+6)!==h||b[p+8]!==0||b[p+9]!==8)return false;p+=10;if(++frames>30||!blocks())return false;}else return false;
 }return false;
}
