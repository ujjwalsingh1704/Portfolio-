import { projects } from './projects';

export default function ProjectArt({ index = 0 }) {
  const { label, color } = projects[index];
  const id = `art-${index}`;
  const bars = [35, 57, 43, 73, 56, 89, 70, 95];
  return <svg className="project-art" viewBox="0 0 800 500" role="img" aria-label={`${label} project illustration`} xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id={`${id}-bg`} x2="1" y2="1"><stop stopColor="#111a31"/><stop offset="1" stopColor="#080e1c"/></linearGradient>
      <linearGradient id={`${id}-glow`} x2="1" y2="1"><stop stopColor={color} stopOpacity=".28"/><stop offset="1" stopColor={color} stopOpacity="0"/></linearGradient>
      <pattern id={`${id}-grid`} width="25" height="25" patternUnits="userSpaceOnUse"><path d="M25 0H0V25" fill="none" stroke="#b9d5ff" strokeOpacity=".07"/></pattern>
    </defs>
    <rect width="800" height="500" fill={`url(#${id}-bg)`}/>
    <rect width="800" height="500" fill={`url(#${id}-grid)`}/>
    <ellipse cx="585" cy="140" rx="290" ry="210" fill={`url(#${id}-glow)`}/>
    <rect x="65" y="57" width="670" height="386" rx="18" fill="#101a2c" stroke={color} strokeOpacity=".45"/>
    <path d="M65 108H735" stroke="#ffffff25"/>
    {[0,1,2].map(n => <circle key={n} cx={90+n*17} cy="83" r="4" fill={color} opacity={.8-n*.2}/>)}
    <text x="158" y="90" fontFamily="Arial,sans-serif" fontSize="18" fontWeight="700" fill="#eef5ff">{label}</text>
    <rect x="84" y="128" width="120" height="294" rx="10" fill="#19243b"/>
    {[0,1,2,3,4].map(n => <g key={n} opacity={n===0?1:.45}><rect x="96" y={148+n*36} width="13" height="13" rx="3" fill={color}/><rect x="117" y={152+n*36} width={65-n*5} height="5" rx="2" fill="#c5d5ee"/></g>)}
    <text x="224" y="151" fontFamily="Arial,sans-serif" fontSize="18" fontWeight="700" fill="#edf5ff">{['Reconciliation overview','Queue activity','Service overview','Meeting intelligence','Campus overview'][index]}</text>
    {index === 3 ? <g>
      <rect x="224" y="174" width="280" height="160" rx="12" fill="#1b2941" stroke={color} strokeOpacity=".6"/>
      <circle cx="364" cy="249" r="27" fill={color} fillOpacity=".9"/>
      <path d="M357 235 L357 263 L377 249 Z" fill="#101a2c"/>
      <path d="M243 310 H485" stroke={color} strokeOpacity=".5" strokeWidth="3"/>
      {[0,1,2,3].map(n => <g key={n}>
        <rect x="518" y={174+n*57} width="180" height="47" rx="8" fill="#1b2941"/>
        <rect x="530" y={186+n*57} width={90-n*8} height="5" rx="2" fill={color}/>
        <rect x="530" y={198+n*57} width="145" height="4" rx="2" fill="#9cabc5"/>
      </g>)}
      {Array.from({length: 32}, (_, n) => <rect key={n} x={226+n*8.5} y={375-(8+(n*13%29))/2} width="4" height={8+(n*13%29)} rx="2" fill={color} opacity=".75"/>)}
    </g> : index === 2 ? <g>
      {[0,1,2].map(n => <g key={n}><path d={`M470 235 L${295+n*175} 314`} stroke={color} strokeWidth="2" opacity=".6"/><rect x={225+n*165} y="312" width="140" height="67" rx="10" fill="#1b3040" stroke={color}/><text x={295+n*165} y="350" textAnchor="middle" fill="#e3fff5" fontSize="15" fontFamily="Arial">{['Product','Order','Inventory'][n]}</text></g>)}
      <rect x="390" y="187" width="160" height="51" rx="10" fill="#23463e" stroke={color}/><text x="470" y="219" textAnchor="middle" fill="#e3fff5" fontSize="16" fontFamily="Arial">API Gateway</text>
    </g> : <>
      {[0,1,2].map(n => <g key={n}><rect x={224+n*163} y="174" width="149" height="65" rx="9" fill="#1b2941" stroke="#ffffff16"/><rect x={238+n*163} y="187" width="64" height="5" rx="2" fill="#9cabc5"/><rect x={238+n*163} y="203" width={75+n*11} height="15" rx="4" fill={color} opacity={.9-n*.15}/></g>)}
      <rect x="224" y="253" width="475" height="150" rx="10" fill="#17233a" stroke="#ffffff16"/>
      {[0,1,2].map(n => <path key={n} d={`M242 ${285+n*34}H680`} stroke="#ffffff16"/>)}
      {bars.map((h,n) => <rect key={n} x={251+n*53} y={388-h} width="28" height={h} rx="4" fill={color} opacity={.48+n*.065}/>)}
    </>}
  </svg>;
}
