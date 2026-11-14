export const COMFORT_KEY = "comfort"

/** Runs in <head> before first paint so a saved comfort setting never flashes. */
export const COMFORT_BOOT = `try{var c=JSON.parse(localStorage.getItem("${COMFORT_KEY}")||"{}"),d=document.documentElement.dataset;if(c.board)d.board=c.board;if(c.size)d.size=c.size;if(c.spacing)d.spacing="wide";if(c.calm)d.motion="less"}catch(e){}`
