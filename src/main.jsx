import React, {useRef, useState} from 'react';
import {createRoot} from 'react-dom/client';
import {roomIds, roomName, todayInGeorgia, nextDay} from '../shared/booking.js';
import landscape from './landscape.svg';
import './style.css';

const title='ვარჯანისის მთის სახლი';
const stamp=new Intl.DateTimeFormat('ka-GE',{dateStyle:'medium',timeStyle:'short',timeZone:'Asia/Tbilisi'});

function GuestPage(){
  const [room,setRoom]=useState('any'), [arrival,setArrival]=useState(''), [departure,setDeparture]=useState('');
  const [pending,setPending]=useState(false), [result,setResult]=useState(null);
  const selector=useRef(null), feedback=useRef(null);
  const today=todayInGeorgia(), minimumDeparture=nextDay(arrival||today);
  function pickRoom(id){
    setRoom(id); document.querySelector('#booking').scrollIntoView(); selector.current?.focus({preventScroll:true});
  }
  async function submit(event){
    event.preventDefault(); const form=event.currentTarget;
    setPending(true); setResult({message:'მოთხოვნა იგზავნება…'});
    try{
      const res=await fetch('/api/requests',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(Object.fromEntries(new FormData(form)))});
      const data=await res.json();
      if(!res.ok) {setResult({error:true,message:data.message||'მოთხოვნა ვერ გაიგზავნა.'});return;}
      form.reset(); setArrival(''); setDeparture(''); setRoom('any');
      setResult({message:'მოთხოვნა მიღებულია. ნომერი: '+data.reference+'. ეს არ არის ჯავშნის დადასტურება.'});
    } catch {setResult({error:true,message:'კავშირი ვერ დამყარდა. სცადე ხელახლა.'});}
    finally {setPending(false);feedback.current?.focus();}
  }
  return <>
    <a className="skip" href="#main">შინაარსზე გადასვლა</a>
    <header><div className="wrap top">
      <a className="brand" href="/"><svg viewBox="0 0 40 40" fill="none" aria-hidden="true"><circle cx="20" cy="20" r="19" stroke="#315d44"/><path d="m7 27 11-14 6 8 4-5 6 11H7Z" stroke="#315d44" strokeWidth="2" strokeLinejoin="round"/></svg>{title}</a>
      <nav className="nav" aria-label="მთავარი ნავიგაცია"><a href="#rooms">ოთახები</a><a href="#booking">ჯავშნის მოთხოვნა</a></nav>
    </div></header>
    <main id="main">
      <section className="hero"><img className="land" src={landscape} alt=""/><div className="wrap hero-inner"><div>
        <span className="eyebrow">ვარჯანისი · ქედა · აჭარა</span><h1>ვარჯანისის<br/>მთის სახლი</h1>
        <p>საოჯახო სასტუმროსა და აგროტურიზმის პროექტი აჭარის მთებში, მდინარის ხეობის ხედით.</p>
        <a className="btn" href="#booking">ჯავშნის მოთხოვნის დატოვება</a>
      </div><span className="caption">აჭარის მთების ილუსტრაცია</span></div></section>
      <div className="wrap">
        <section className="intro"><h2>სახლი ვარჯანისში</h2><p>სახლი ქედის მუნიციპალიტეტის სოფელ ვარჯანისშია. ეზოში ადრე ვენახი იყო, ახლოს კი ბუნებრივი წყაროა. სახლის ტერიტორიიდან მთები და მდინარის ხეობა ჩანს.</p></section>
        <section className="rooms" id="rooms"><span className="eyebrow">შეარჩიე ოთახი</span><h2>ოთახები</h2>
          <p className="sub">პროექტში რვა ოთახია. ფოტოები, ტევადობა და ფასები ჯერ არ არის გამოქვეყნებული. შეგიძლია მიუთითო სასურველი ოთახი ან არჩევანი მასპინძელს დაუტოვო.</p>
          <div className="roomgrid">{roomIds.slice(1).map(id=><article className="room" key={id}><h3>{roomName(id)}</h3><button className="pick" type="button" onClick={()=>pickRoom(id)} aria-label={roomName(id)+': არჩევა'}>არჩევა</button></article>)}</div>
        </section>
      </div>
      <section className="booking" id="booking"><div className="wrap bookgrid"><div><span className="eyebrow">ვარჯანისში სტუმრობა</span><h2>ჯავშნის მოთხოვნა</h2>
        <p className="sub">მიუთითე თარიღები, ოთახი და სტუმრების რაოდენობა. ეს ფორმა არ აჩვენებს თავისუფალ თარიღებს, არ იღებს გადახდას და არ ადასტურებს ჯავშანს.</p></div>
        <form onSubmit={submit}><div className="fields">
          <label>ჩამოსვლა <input name="arrival" type="date" min={today} required value={arrival} onChange={e=>{const value=e.target.value;setArrival(value); if(departure<nextDay(value||today))setDeparture('');}}/></label>
          <label>გასვლა <input name="departure" type="date" min={minimumDeparture} required value={departure} onChange={e=>setDeparture(e.target.value)}/></label>
          <label>ოთახი <select ref={selector} name="room" value={room} onChange={e=>setRoom(e.target.value)}>{roomIds.map(id=><option key={id} value={id}>{roomName(id)}</option>)}</select></label>
          <label>სტუმრების რაოდენობა <input name="guests" type="number" min="1" max="16" defaultValue="2" required/></label>
          <label className="full">სახელი <input name="name" autoComplete="name" maxLength="100" required/></label>
          <label className="full">ელფოსტა <input name="email" type="email" autoComplete="email" maxLength="200" required/></label>
          <label className="full">შენიშვნა (არასავალდებულო) <textarea name="note" maxLength="600"/></label>
        </div><p className="fine">სახელი და ელფოსტა გამოიყენება მხოლოდ ამ მოთხოვნაზე დასაკავშირებლად.</p>
          <button className="btn" type="submit" disabled={pending}>მოთხოვნის გაგზავნა</button>
          <p className={'feedback'+(result?.error?' error':'')} tabIndex="-1" role="status" ref={feedback}>{result?.message}</p>
        </form></div>
      </section>
    </main>
    <footer className="footer"><div className="wrap"><small>{title} · ქედა, აჭარა</small><small><a href="/requests">მასპინძლის გვერდი</a></small></div></footer>
  </>;
}

function HostPage(){
  const [rows,setRows]=useState(null),[error,setError]=useState(''),[loading,setLoading]=useState(false);
  async function load(event){
    event.preventDefault(); const form=event.currentTarget;
    const token=String(new FormData(form).get('token')||'').trim();
    form.reset(); setError(''); setLoading(true); setRows(null);
    try{
      const res=await fetch('/api/host/requests',{headers:{Authorization:'Bearer '+token},cache:'no-store'});
      const data=await res.json();
      if(!res.ok){setError(data.message||'მოთხოვნები ვერ ჩაიტვირთა.');return;}
      setRows(data.requests);
    } catch {setError('კავშირი ვერ დამყარდა. სცადე ხელახლა.');}
    finally {setLoading(false);}
  }
  return <main className="wrap admin">
    <a href="/">სტუმრის გვერდი</a><h1>ჯავშნის მოთხოვნები</h1><p>აქ ჩანს სტუმრის გვერდიდან მიღებული ბოლო 200 მოთხოვნა. მოთხოვნა არ არის დადასტურებული ჯავშანი.</p>
    <form className="host-form ticket" onSubmit={load}><label>მასპინძლის წვდომის გასაღები <input name="token" type="password" autoComplete="off" required maxLength="200"/></label>
      <div className="host-controls"><button className="btn" disabled={loading}>{loading?'იტვირთება…':'მოთხოვნების ნახვა'}</button>
      {rows&&<button className="btn" type="button" onClick={()=>setRows(null)}>მოთხოვნების დამალვა</button>}</div>
    </form>
    {error&&<p className="feedback error" role="alert">{error}</p>}
    {rows?.length===0&&<p role="status">მოთხოვნები ჯერ არ არის.</p>}
    {rows?.map(r=><article className="ticket" key={r.id}>
      <h2>{r.name} · {roomName(r.room)}</h2><p><strong>{r.arrival} – {r.departure}</strong> · {r.guests} სტუმარი</p>
      <p>ელფოსტა: {r.email}</p>{r.note&&<p>{r.note}</p>}
      <p>მოთხოვნა: {r.id.slice(0,8).toUpperCase()} · <time dateTime={r.created_at}>{stamp.format(new Date(r.created_at))}</time></p>
    </article>)}
  </main>;
}
createRoot(document.querySelector('#root')).render(window.location.pathname.replace(/\/$/,'')==='/requests'?<HostPage/>:<GuestPage/>);
