
export async function log(message='⌚') {
  const time = new Date().toLocaleString('en-IN', {
    timeZone: 'Asia/Kolkata',
    hour12: false
  });


  console.log(`🕗 [${time} IST] ${message}`);

}
