import { useEffect, useRef, useState } from 'react';
import { createChart, CandlestickSeries } from 'lightweight-charts';

const COINS = ['BTCUSDT', 'ETHUSDT', 'SOLUSDT', 'XRPUSDT', 'AVAXUSDT'];
const TIMES = ['1m', '5m', '15m', '1h', '4h', '1d'];

export default function App() {
  const chartRef = useRef(null);
  const [symbol, setSymbol] = useState('BTCUSDT');
  const [tf, setTf] = useState('1m');
  const [price, setPrice] = useState('Yükleniyor...');

  useEffect(() => {
    const chart = createChart(chartRef.current, {
      layout: { background: { color: '#131722' }, textColor: '#d1d4dc' },
      grid: { vertLines: { color: '#1e222d' }, horzLines: { color: '#1e222d' } },
      width: chartRef.current.clientWidth,
      height: chartRef.current.clientHeight,
    });

    const candles = chart.addSeries(CandlestickSeries, {
      upColor: '#26a69a', downColor: '#ef5350', borderVisible: false,
      wickUpColor: '#26a69a', wickDownColor: '#ef5350',
    });

    fetch(`https://binance.com{symbol}&interval=${tf}&limit=200`)
      .then(r => r.json())
      .then(data => {
        const list = data.map(d => ({
          time: d[0] / 1000, open: +d[1], high: +d[2], low: +d[3], close: +d[4]
        }));
        candles.setData(list);
        if (list.length) setPrice(list[list.length - 1].close);
      });

    const ws = new WebSocket(`wss://://binance.com{symbol.toLowerCase()}@kline_${tf}`);
    ws.onmessage = (e) => {
      const k = JSON.parse(e.data).k;
      candles.update({ time: k.t / 1000, open: +k.o, high: +k.h, low: +k.l, close: +k.c });
      setPrice(+k.c);
    };

    const resize = () => chart.applyOptions({ width: chartRef.current.clientWidth, height: chartRef.current.clientHeight });
    window.addEventListener('resize', resize);
    return () => { window.removeEventListener('resize', resize); ws.close(); chart.remove(); };
  }, [symbol, tf]);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100vh', background: '#131722', color: '#fff', fontFamily: 'sans-serif', margin: 0 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '10px 15px', borderBottom: '1px solid #2a2e39' }}>
        <b style={{ color: '#2962ff' }}>◈ {symbol}</b>
        <span style={{ color: '#26a69a', fontWeight: 'bold' }}>{price}</span>
        <div style={{ marginLeft: '20px', display: 'flex', gap: '5px' }}>
          {TIMES.map(t => (
            <button key={t} onClick={() => setTf(t)} style={{ background: tf === t ? '#2962ff' : '#1e222d', color: '#fff', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer' }}>{t}</button>
          ))}
        </div>
      </div>
      <div style={{ display: 'flex', flex: 1 }}>
        <div ref={chartRef} style={{ flex: 1 }} />
        <div style={{ width: '180px', borderLeft: '1px solid #2a2e39', padding: '10px' }}>
          <div style={{ fontSize: '12px', color: '#868993', marginBottom: '10px' }}>İZLEME LİSTESİ</div>
          {COINS.map(c => (
            <div key={c} onClick={() => setSymbol(c)} style={{ padding: '8px', cursor: 'pointer', borderRadius: '4px', background: symbol === c ? '#1e222d' : 'transparent', color: symbol === c ? '#2962ff' : '#d1d4dc', marginBottom: '4px' }}>
              {c}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
