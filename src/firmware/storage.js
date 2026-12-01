export function read(key,fallback){try{const v=JSON.parse(localStorage.getItem(key));return v===null||typeof v!==typeof fallback||Array.isArray(v)!==Array.isArray(fallback)?fallback:v;}catch{return fallback;}}
export function write(key,value){try{localStorage.setItem(key,JSON.stringify(value));}catch{}}
