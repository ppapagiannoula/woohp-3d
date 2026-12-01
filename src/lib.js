import {mountWhoop} from './whoop.js';
export {mountWhoop};
if(typeof customElements!=='undefined'&&!customElements.get('whoop-3d')){
 customElements.define('whoop-3d',class extends HTMLElement{
  connectedCallback(){this.style.display='block';this._stop=mountWhoop(this);}
  disconnectedCallback(){this._stop&&this._stop();this._stop=null;}
 });
}
