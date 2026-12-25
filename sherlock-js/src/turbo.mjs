// TURBO before a command is a word of this program, not of the game: it is
// taken off before the parser and only says to run without the pace of the
// clock on the screen. Rules, random draws and texts are the same.
export function splitTurbo(input){
 const match=/^\s*TURBO\s+(?=\S)/i.exec(input);
 return match?{turbo:true,command:input.slice(match[0].length)}:{turbo:false,command:input};
}
// How long a stretch of minutes may take before the page is painted again and
// can receive Enter.
export const TURBO_SLICE=40;
