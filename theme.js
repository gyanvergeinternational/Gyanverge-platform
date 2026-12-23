(function(){var t="system";try{t=localStorage.getItem("gv_theme")||"system"}catch(e){}
var d=t==="dark"||(t==="system"&&matchMedia("(prefers-color-scheme: dark)").matches);
document.documentElement.dataset.theme=d?"dark":"light";document.documentElement.dataset.pref=t;})();
