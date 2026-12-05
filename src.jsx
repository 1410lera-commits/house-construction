import React,{useEffect,useState} from 'react';
import {createRoot} from 'react-dom/client';
import {calculate,prices} from './estimate';
const pages={home:'Главная',services:'Услуги',calc:'Калькулятор',about:'О нас',contacts:'Контакты'};
const money=n=>n.toLocaleString('ru-RU')+' ₽';
const services=[
 ['Строительство под ключ','Возводим фундамент, стены и кровлю. Подбираем конструкцию под грунт участка, площадь и этажность дома.'],
 ['Проектирование','Разрабатываем планировку, фасады и рабочие чертежи. Адаптируем готовый проект под участок и состав семьи.'],
 ['Отделка и ремонт','Утепляем фасад, прокладываем коммуникации, штукатурим стены и укладываем напольные покрытия.'],
 ['Консультации','Сравниваем материалы, составляем предварительную смету и согласуем очередность работ.']
];
const reviews=[
 ['Анна и Сергей Петровы','Проект был разработан быстро и с учетом всех наших требований. Строительство прошло в срок, а качество работ превзошло наши ожидания.'],
 ['Игорь Сидоров','Особенно понравился калькулятор стоимости, который позволил заранее понять, какие расходы нас ожидают.'],
 ['Елена Кузнецова','Работы были выполнены качественно, и команда всегда была на связи, что очень важно.']
];
const contact=<address>Москва, ул. Примерная, д. 10<br/><a href="tel:+79991771717">8 (999) 177-17-17</a><br/><a href="mailto:info@architecturecomfort.ru">info@architecturecomfort.ru</a></address>;
async function send(path,data){
 const response=await fetch('/api/'+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(data)});
 const body=await response.json();if(!response.ok)throw Error(body.error);return body;
}
function Home(){return <><section className="hero"><img src="images/photo2.webp" alt="Двухэтажный загородный дом"/><div><h1>Строительство<br/>загородных домов</h1><p>Проектируем и строим дома под ключ с 2010 года. От первого эскиза до чистовой отделки.</p><a className="button" href="#calc">Рассчитать стоимость →</a></div></section><h2>Отзывы клиентов</h2><section className="cards">{reviews.map(([name,quote])=><blockquote key={name}><p>«{quote}»</p><cite>{name}</cite></blockquote>)}</section></>;}
function Services(){return <><h1>Наши услуги</h1><section className="cards">{services.map(([name,body])=><article key={name}><h2>{name}</h2><p>{body}</p></article>)}</section><h2>Галерея работ</h2><div className="cards">{['Дом из дерева','Возведение стен','Загородный дом'].map((name,i)=><figure key={name}><img src={'images/photo'+i+'.webp'} alt={name} loading="lazy"/><figcaption>{name}</figcaption></figure>)}</div></>;}
function About(){return <><h1>О компании</h1><div className="split"><div><h2>Архитектура Комфорта</h2><p>С 2010 года мы проектируем и строим жилые дома. В команде работают архитекторы, инженеры и строители. Вместе они ведут проект от планировки до отделки.</p><h2>Миссия и ценности</h2><p>Создаём удобные и безопасные пространства для жизни. Для нас важны качество материалов, бережное отношение к участку и внимание к пожеланиям семьи.</p><h2>Наш офис</h2>{contact}</div><img src="images/photo3.webp" alt="Работа с проектом дома"/></div></>;}
function Contacts(){const [status,S]=useState('');return <><h1>Контакты</h1><div className="split"><section>{contact}<p>Пн–пт 10:00–19:00 · Сб 10:00–16:00<br/>Вс — выходной</p><iframe title="Поиск офиса на карте Москвы" loading="lazy" src={'https://yandex.ru/map-widget/v1/?text='+encodeURIComponent('Москва, улица Примерная, дом 10')}/></section><form onSubmit={async e=>{e.preventDefault();const f=e.currentTarget;S('Отправка…');try{await send('messages',Object.fromEntries(new FormData(f)));f.reset();S('Сообщение отправлено.');}catch(err){S(err.message);}}}><h2>Напишите нам</h2><label>Имя<input required name="name" maxLength="100"/></label><label>Email<input required type="email" name="email" maxLength="254"/></label><label>Сообщение<textarea required name="message" maxLength="2000"/></label><button disabled={status==='Отправка…'}>Отправить</button><p role="status">{status}</p></form></div></>;}
function Calculator(){
 const [result,R]=useState(null),[status,S]=useState('');
 function submit(e){e.preventDefault();const f=new FormData(e.currentTarget);
 const input={area:Number(f.get('area')),floors:Number(f.get('floors')),foundation:f.get('foundation'),walls:f.get('walls'),roof:f.get('roof'),options:f.getAll('options')};
 try{R({input,...calculate(input)});S('');}catch(err){S(err.message);}
 }
 return <><h1>Калькулятор строительства</h1><div className="split"><form onSubmit={submit} onChange={()=>{R(null);S('');}}><label>Общая площадь всех этажей, м²<input required type="number" step=".1" name="area" min="20" max="1500" defaultValue="120"/></label>
 {Object.entries({floors:['Количество этажей',[1,2,3]],foundation:['Фундамент',Object.keys(prices.foundation)],walls:['Стены',Object.keys(prices.walls)],roof:['Крыша',Object.keys(prices.roof)]}).map(([key,[label,items]])=><label key={key}>{label}<select name={key}>{items.map(n=><option key={n}>{n}</option>)}</select></label>)}
 <fieldset><legend>Дополнительно</legend>{Object.keys(prices.options).map(x=><label className="check" key={x}><input type="checkbox" name="options" value={x}/>{x}</label>)}</fieldset><button>Рассчитать стоимость</button></form>
 <section className="estimate"><h2>Предварительная смета</h2>{result?<><p>{result.input.area} м² · Этажей: {result.input.floors}</p><dl>{result.lines.map(([label,n])=><div key={label}><dt>{label}</dt><dd>{money(n)}</dd></div>)}</dl><h3>Итого {money(result.total)}</h3><button disabled={status.startsWith('Сохран')||status==='Сохраняем…'} onClick={async()=>{S('Сохраняем…');try{const v=await send('estimates',result.input);S('Сохранено. Номер '+v.number);}catch(err){S(err.message);}}}>Сохранить расчёт</button> <a className="email" href={'mailto:?subject='+encodeURIComponent('Смета строительства дома')+'&body='+encodeURIComponent([result.input.area+' м², этажей: '+result.input.floors,result.input.foundation+', '+result.input.walls+', '+result.input.roof,...result.lines.map(([s,n])=>s+' — '+money(n)),'Итого: '+money(result.total)].join('\n'))}>Отправить по почте</a></>:<p>Заполните параметры дома, чтобы увидеть стоимость по видам работ.</p>}<p role="status">{status}</p></section></div></>;
}
const screens={home:Home,about:About,services:Services,contacts:Contacts,calc:Calculator};
function App(){const [page,P]=useState(location.hash.slice(1)||'home');useEffect(()=>{const change=()=>{P(location.hash.slice(1)||'home');window.scrollTo(0,0);};window.addEventListener('hashchange',change);return()=>window.removeEventListener('hashchange',change);},[]);const Screen=screens[page]||Home;return <><header><a className="brand" href="#home"><span className="mark" aria-hidden="true">⌂</span> Архитектура Комфорта</a><nav>{Object.entries(pages).map(([k,v])=><a aria-current={page===k?'page':undefined} href={'#'+k} key={k}>{v}</a>)}</nav></header><main><Screen/></main><footer><strong>Архитектура Комфорта</strong>{contact}</footer></>;}
createRoot(document.getElementById('root')).render(<App/>);
