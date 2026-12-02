// ETF en cartera. Cada cuenta: valor total, número de posiciones y, por ISIN, valor en euros, ganancia en euros y títulos.
// Para actualizar, pásame las posiciones y cambio estos números.
window.ETFCAR = { fecha: "2 de diciembre de 2026", carteras: [
  { n: "Cuenta 1", total: 32707.77, posiciones: 19, items: [
    {"i":"LU1861132840","v":2593.88,"pl":508.02,"t":44},
    {"i":"LU2182388236","v":1981.28,"pl":-63.02,"t":42},
    {"i":"IE00BYPLS672","v":1920.66,"pl":901.86,"t":74},
    {"i":"IE000NDWFGA5","v":1213.75,"pl":-823.29,"t":22},
    {"i":"IE00BGBN6P67","v":2913.68,"pl":-59.76,"t":46},
    {"i":"IE00BYMS5W68","v":2375.90,"pl":350.18,"t":263},
    {"i":"IE00BYZK4776","v":2738.88,"pl":701.79,"t":274},
    {"i":"IE00BYXG2H39","v":2768.50,"pl":735.93,"t":411},
    {"i":"IE00BDFJYM28","v":1941.36,"pl":-91.89,"t":148},
    {"i":"IE00BFXR7900","v":1568.21,"pl":-479.53,"t":75},
    {"i":"IE00BF0M6N54","v":1393.05,"pl":197.10,"t":129},
    {"i":"LU2023678878","v":2658.69,"pl":623.63,"t":14},
    {"i":"IE000YU9K6K2","v":891.80,"pl":-89.62,"t":38},
    {"i":"IE000KHX9DX6","v":1451.98,"pl":-577.65,"t":45},
    {"i":"IE00BJGWQN72","v":1698.75,"pl":680.47,"t":13},
    {"i":"IE00BGV5VN51","v":null,"pl":null,"t":null}
  ] },
  { n: "Cuenta 2", total: null, posiciones: 22, items: [
    {"i":"LU1681047236","v":3666.08,"pl":225.68,"t":211},
    {"i":"LU1681045024","v":4309.68,"pl":-143.43,"t":180},
    {"i":"IE00BMH5Y327","v":3579.48,"pl":-12.96,"t":11},
    {"i":"IE00BGBN6P67","v":1456.84,"pl":112.32,"t":24},
    {"i":"IE00BYMS5W68","v":1239.60,"pl":246.00,"t":604},
    {"i":"IE00BYVQ9F29","v":9504.54,"pl":1210.68,"t":450},
    {"i":"IE000VA628D5","v":2646.00,"pl":235.20,"t":195},
    {"i":"IE00B4M7GH52","v":7104.83,"pl":1649.98,"t":15},
    {"i":"IE00BKWQ0J47","v":6468.75,"pl":694.18,"t":489},
    {"i":"IE00BYYW2V44","v":8738.19,"pl":796.93,"t":35},
    {"i":"IE00BJGWQN72","v":null,"pl":null,"t":null}
  ] }
] };
window.ETFMET = {"LU1861132840":{"nombre":"Amundi MSCI Robotics & AI ESG","r1":22.0,"r3":16.2,"ri":9.2,"meses":60,"vol":21.0,"mdd":-21.6},"LU2182388236":{"nombre":"Amundi Euro Aggregate Bond","r1":-0.7,"r3":0.9,"ri":-1.9,"meses":60,"vol":6.1,"mdd":-17.6},"IE00BYPLS672":{"nombre":"L&G Cyber Security","r1":74.5,"r3":28.2,"ri":15.3,"meses":60,"vol":24.5,"mdd":-28.7},"IE000NDWFGA5":{"nombre":"Global X Uranium","r1":-26.8,"r3":6.3,"ri":8.5,"meses":55,"vol":42.0,"mdd":-45.4},"IE00BGBN6P67":{"nombre":"Invesco CoinShares Global Blockchain","r1":0.3,"r3":19.2,"ri":5.8,"meses":60,"vol":37.4,"mdd":-49.4},"IE00BYMS5W68":{"nombre":"Invesco KBW NASDAQ Fintech","r1":3.2,"r3":9.2,"ri":4.1,"meses":60,"vol":22.5,"mdd":-30.0},"IE00BYZK4776":{"nombre":"iShares Healthcare Innovation","r1":36.2,"r3":15.6,"ri":4.2,"meses":60,"vol":17.3,"mdd":-32.2},"IE00BYXG2H39":{"nombre":"iShares NASDAQ US Biotechnology","r1":41.7,"r3":20.7,"ri":11.1,"meses":60,"vol":17.4,"mdd":-20.1},"IE00BDFJYM28":{"nombre":"iShares US Aggregate Bond EUR Hedged","r1":-3.0,"r3":0.4,"ri":-2.5,"meses":60,"vol":6.4,"mdd":-19.0},"IE00BFXR7900":{"nombre":"KraneShares CSI China Internet","r1":-31.9,"r3":-3.1,"ri":-7.0,"meses":60,"vol":35.5,"mdd":-41.0},"IE00BF0M6N54":{"nombre":"L&G Ecommerce Logistics","r1":15.7,"r3":7.8,"ri":3.9,"meses":60,"vol":16.0,"mdd":-22.4},"LU2023678878":{"nombre":"Amundi MSCI Digital Economy","r1":19.8,"r3":18.9,"ri":7.4,"meses":60,"vol":20.7,"mdd":-35.5},"IE000YU9K6K2":{"nombre":"VanEck Space Innovators","r1":11.3,"r3":42.6,"ri":29.1,"meses":53,"vol":37.0,"mdd":-44.0},"IE000KHX9DX6":{"nombre":"WisdomTree Strategic Metals and Rare Earth Miners","r1":-16.5,"r3":null,"ri":16.5,"meses":32,"vol":32.5,"mdd":-35.9},"IE00BJGWQN72":{"nombre":"WisdomTree Cloud Computing","r1":27.7,"r3":6.7,"ri":-3.9,"meses":60,"vol":30.6,"mdd":-51.3},"IE00BGV5VN51":{"nombre":"Xtrackers Artificial Intelligence & Big Data","r1":29.1,"r3":26.0,"ri":17.5,"meses":60,"vol":23.5,"mdd":-31.8},"LU1681047236":{"nombre":"Amundi Euro Stoxx 50","r1":9.7,"r3":14.4,"ri":10.8,"meses":60,"vol":14.5,"mdd":-20.6},"LU1681045024":{"nombre":"Amundi MSCI Emerging Markets Latin America","r1":13.2,"r3":6.6,"ri":12.4,"meses":60,"vol":19.2,"mdd":-22.1},"IE00BMH5Y327":{"nombre":"Global X Data Center REITs and Digital Infrastructure","r1":20.2,"r3":18.6,"ri":9.9,"meses":59,"vol":21.4,"mdd":-21.9},"IE00BYVQ9F29":{"nombre":"iShares Nasdaq 100 EUR Hedged Acc","r1":5.4,"r3":15.6,"ri":8.4,"meses":60,"vol":21.0,"mdd":-36.3},"IE000VA628D5":{"nombre":"iShares S&P 500 Top 20","r1":11.7,"r3":null,"ri":12.0,"meses":25,"vol":19.4,"mdd":-20.1},"IE00B4M7GH52":{"nombre":"iShares MSCI Poland","r1":27.6,"r3":25.0,"ri":17.1,"meses":60,"vol":23.5,"mdd":-42.1},"IE00BKWQ0J47":{"nombre":"SPDR MSCI Europe Industrials","r1":6.6,"r3":15.3,"ri":10.1,"meses":60,"vol":17.6,"mdd":-26.6},"IE00BYYW2V44":{"nombre":"SPDR S&P 500 EUR Hedged","r1":6.2,"r3":16.6,"ri":7.9,"meses":59,"vol":15.2,"mdd":-24.6}};
