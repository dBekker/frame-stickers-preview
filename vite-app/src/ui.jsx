import React from 'react';
import { FAQS, PRICE, calcPrice, rubles } from './data.js';
import './calc.css';

export const Btn = ({ children, kind = 'primary', size, href, type, full, onClick }) => {
  const cls = `btn btn-${kind}${size ? ' btn-' + size : ''}${full ? ' btn-full' : ''}`;
  if (href) return <a className={cls} href={href}>{children}</a>;
  return <button className={cls} type={type || 'button'} onClick={onClick}>{children}</button>;
};

export const SecHead = ({ label, title, lead, light }) => (
  <div className={'sec-head' + (light ? ' light' : '')}>
    <div className="label">{label}</div>
    <h2>{title}</h2>
    {lead && <p className="lead">{lead}</p>}
  </div>
);

function useMediaQuery(query) {
  const [matches, setMatches] = React.useState(() => window.matchMedia(query).matches);
  React.useEffect(() => {
    const media = window.matchMedia(query);
    const update = () => setMatches(media.matches);
    media.addEventListener('change', update);
    update();
    return () => media.removeEventListener('change', update);
  }, [query]);
  return matches;
}

export const LoopVideo = ({ name, poster, mobilePoster, eager, className, pos }) => {
  const ref = React.useRef(null);
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)');
  const portrait = useMediaQuery('(max-aspect-ratio: 1/1)');
  const mobile = portrait && Boolean(mobilePoster);
  const base = `/video/hero${name}`;
  const video = base + (mobile ? '_720x1280' : '_1920x1080');
  const cover = mobile ? mobilePoster : poster || `${base}_poster_1920x1080.jpg`;
  const style = pos ? { objectPosition: pos } : undefined;

  React.useEffect(() => {
    const v = ref.current;
    if (!v) return;
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) v.play().catch(() => {});
      else v.pause();
    }, { threshold: 0.15 });
    io.observe(v);
    return () => {
      io.disconnect();
      v.pause();
    };
  }, [video, reducedMotion]);

  if (reducedMotion) {
    return <img className={className} src={cover} alt="" style={style} loading={eager ? 'eager' : 'lazy'} />;
  }
  return (
    <video key={video} ref={ref} className={className} muted loop playsInline preload={eager ? 'auto' : 'none'}
      poster={cover} style={style}>
      <source src={`${video}.webm`} type="video/webm" />
      <source src={`${video}.mp4`} type="video/mp4" />
    </video>
  );
};

export const Photo = ({ img, alt, pos }) => (
  <img src={`/img/${img}.jpg`} alt={alt} loading="lazy" decoding="async" style={pos ? { objectPosition: pos } : undefined} />
);

export const FIcon = ({ name }) => {
  const paths = {
    water: <><path d="M16 4s-9 10-9 16a9 9 0 0 0 18 0c0-6-9-16-9-16Z" /><path d="M12 20a4 4 0 0 0 4 4" /></>,
    shield: <><path d="M16 4l10 4v6c0 7-4.5 11-10 14C10.500 25 6 21 6 14V8l10-4Z" /><path d="M12 15l3 3 5-6" /></>,
    grip: <><rect x="6" y="6" width="20" height="20" rx="3" /><path d="M11 16h10M16 11v10" /></>,
    relief: <><path d="M4 22h6l3-8h6l3 8h6" /><path d="M4 27h24" opacity=".45" /></>,
    color: <><circle cx="12" cy="13" r="7" /><circle cx="20" cy="13" r="7" /><circle cx="16" cy="20" r="7" /></>,
    cut: <><circle cx="9" cy="23" r="3.5" /><circle cx="23" cy="23" r="3.5" /><path d="M11.500 20.500 24 5M20.500 20.500 8 5" /></>,
  };
  return (
    <svg width="28" height="28" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {paths[name]}
    </svg>
  );
};

export const Faq = () => {
  const [open, setOpen] = React.useState(0);
  return (
    <div className="faq">
      {FAQS.map((f, i) => {
        const isOpen = open === i;
        return (
          <div key={i} className={'faq-item' + (isOpen ? ' open' : '')}>
            <button onClick={() => setOpen(isOpen ? -1 : i)} aria-expanded={isOpen}>
              <span>{f.q}</span>
              <span className="faq-sign" aria-hidden="true">{isOpen ? '−' : '+'}</span>
            </button>
            <div className="faq-body"><p>{f.a}</p></div>
          </div>
        );
      })}
    </div>
  );
};

function centimetres(input) {
  const value = input.trim().replace(',', '.');
  return /^\d*(?:\.\d{0,2})?$/.test(value) ? Number(value) : NaN;
}

export const Calc = ({ onRequest }) => {
  const [width, setWidth] = React.useState('27');
  const [length, setLength] = React.useState('100');
  const [sheets, setSheets] = React.useState('1');
  const [varnish, setVarnish] = React.useState('матовый');
  const [foil, setFoil] = React.useState(false);

  const widthCm = centimetres(width);
  const lengthCm = centimetres(length);
  const count = /^\d+$/.test(sheets) ? Number(sheets) : NaN;
  const widthOk = widthCm > 0 && widthCm <= 27.5;
  const lengthOk = lengthCm > 0 && Number.isFinite(lengthCm);
  const countOk = count > 0 && Number.isSafeInteger(count);
  const area = widthCm * lengthCm * count / 10000;
  const total = calcPrice(area, foil);
  const areaText = area.toLocaleString('ru-RU', { maximumFractionDigits: 8 }) + ' м²';

  let error = '';
  if (!widthOk) error = 'Введите ширину от 0,01 до 27,5 см.';
  else if (!lengthOk) error = 'Укажите длину в сантиметрах, до двух знаков после запятой.';
  else if (!countOk) error = 'Укажите целое количество листов от 1.';
  else if (total > Number.MAX_SAFE_INTEGER / 100) error = 'Для такого объёма уточните стоимость у менеджера.';

  function requestQuote(event) {
    event.preventDefault();
    if (error) return;
    const dimensions = widthCm.toLocaleString('ru-RU') + ' × ' + lengthCm.toLocaleString('ru-RU') + ' см';
    const finish = varnish + ' лак, ' + (foil ? 'с фольгой' : 'без фольги');
    onRequest?.([dimensions, 'листов: ' + count, areaText, finish, rubles(total)].join(' · '));
    window.location.hash = 'contact';
  }

  return (
    <form className="calc" aria-label="Калькулятор стоимости печати" onSubmit={requestQuote}>
      <div className="calc-inputs">
        <label>
          <span>Ширина, см</span>
          <input inputMode="decimal" value={width} onChange={e => setWidth(e.target.value)}
            aria-invalid={!widthOk} aria-describedby={!widthOk ? 'calc-error' : undefined} />
        </label>
        <label>
          <span>Длина, см</span>
          <input inputMode="decimal" value={length} onChange={e => setLength(e.target.value)}
            aria-invalid={!lengthOk} aria-describedby={!lengthOk ? 'calc-error' : undefined} />
        </label>
        <div className="calc-count">
          <label htmlFor="calc-sheets">Листов</label>
          <div className="calc-stepper">
            <button type="button" aria-label="Уменьшить количество листов"
              disabled={!countOk || count === 1} onClick={() => setSheets(String(count - 1))}>−</button>
            <input id="calc-sheets" inputMode="numeric" value={sheets} onChange={e => setSheets(e.target.value)}
              aria-invalid={!countOk} aria-describedby={!countOk ? 'calc-error' : undefined} />
            <button type="button" aria-label="Увеличить количество листов"
              disabled={count === Number.MAX_SAFE_INTEGER} onClick={() => setSheets(countOk ? String(count + 1) : '1')}>+</button>
          </div>
        </div>
      </div>
      {error && <p className="calc-error" id="calc-error" role="alert">{error}</p>}

      <fieldset className="calc-varnish">
        <legend>Лак</legend>
        <div>
          {['матовый', 'глянцевый'].map(option => (
            <label key={option}>
              <input type="radio" name="varnish" checked={varnish === option}
                value={option} onChange={() => setVarnish(option)} />
              <span>{option}</span>
            </label>
          ))}
        </div>
      </fieldset>
      <label className="calc-foil">
        <span>Фольга <strong>+{PRICE.foilPercent}%</strong></span>
        <input type="checkbox" role="switch" checked={foil} onChange={e => setFoil(e.target.checked)} />
      </label>

      <div className="calc-total">
        <output aria-live="polite">
          <span>Площадь заказа{!error && ' · ' + areaText}</span>
          <strong className="calc-sum">{error ? '—' : rubles(total)}</strong>
        </output>
        <button type="submit" className="btn btn-primary" disabled={!!error}>Перейти к заявке</button>
      </div>
      <p className="calc-note">Точную стоимость подтвердит менеджер после проверки макета.</p>
    </form>
  );
};
