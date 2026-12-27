// The time that goes by itself, an option of the pages. The original reads the
// keyboard 3000 times, about a minute (A536); without a key it goes on with a
// wait of five minutes (9948), and then again, until somebody types. Here the
// minute is counted in seconds by the page; the turn is the engine's own.
export const IDLE_SECONDS=60;
export const IDLE_KEY='sherlock-idle-time';
/** The turn of a minute without a key: null is the original's own duration, five minutes. */
export const IDLE_TURN={idle:true,minutes:null};
/** Sent by a part of the page that keeps its keys for itself, such as the model in its frame. */
export const TOUCH='sherlock:touch';
/** Counts the seconds in which nobody touches anything. `ready` says whether the
 *  time may go by now: when it may not, the count starts again. */
export class IdleClock{
 constructor({ready,elapsed,seconds=IDLE_SECONDS}){Object.assign(this,{ready,elapsed,seconds,count:0});}
 touch(){this.count=0;}
 tick(){if(!this.ready())return this.touch();if(++this.count<this.seconds)return;this.touch();this.elapsed();}
 start(target=window){
  for(const kind of ['keydown','pointerdown','wheel',TOUCH])target.addEventListener(kind,()=>this.touch(),{capture:true,passive:true});
  setInterval(()=>this.tick(),1000);return this;
 }
}
