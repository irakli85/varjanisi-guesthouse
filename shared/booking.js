export const roomIds = ['any','1','2','3','4','5','6','7','8'];
export const roomName = id => id === 'any' ? 'ნებისმიერი ოთახი' : 'ოთახი №'+id;
export const todayInGeorgia = (now=new Date()) => new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Tbilisi',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
export const nextDay = date => {
  const d=new Date(date+'T00:00:00Z');
  if(Number.isNaN(+d)) return '';
  d.setUTCDate(d.getUTCDate()+1);
  return d.toISOString().slice(0,10);
};
