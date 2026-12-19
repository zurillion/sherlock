// The common story ending has a visible acknowledgement BEFORE clearing the
// upper window. Domain execution stops here; the browser releases these display
// operations in order. No actor/callback may run after the selected ending.
export function finishStory(host,text,actor,messages,{reason='story',entry='9E74'}={}){
 const g=host.game;host.print(text,actor,{},messages,{force:true});
 g.ended={entry,reason,text_pointer:text};
 messages.push({kind:'narrative',text:'',screen_ack:true});
 for(let i=0;i<18;i++){g.sourceDisplay.feed('\n');g.sourceDisplay.state.counter=0;}
 // The ending text and the C316 scroll of all eighteen rows save registers
 // through 5D10..5D3F (6A33 at Victoria: C33A). None of those frames is projected.
 g.sourceDisplay.invalidateScratch();
 messages.push({kind:'narrative',text:'',screen_clear:true});
 return {success:true,cost:0,ended:true};
}
