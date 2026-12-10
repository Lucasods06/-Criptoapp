import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import type { CoinProps } from '../home'
import style from './datail.module.css'

interface ResponseProps {
  data: CoinProps;
}
interface ErrorProps {
  error: string;
}
type DataProps = ResponseProps | ErrorProps;
export function Detail() {
  const { cripto } = useParams();
  const navigate = useNavigate();
  const [coin, setCoin] = useState<CoinProps | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function getCoin() {
      try {
        fetch(`https://rest.coincap.io/v3/assets/${cripto}?apiKey=6f1b38f34479184bd5b42d6d7efcd43268518c1f6c4928897b97fef38f2f3e82&limit=10&offset`)
          .then(response => response.json())
          .then((data: DataProps) => {
            if ('error' in data) {
              navigate('/')
              return
            }
            const price = Intl.NumberFormat('en-US', {
              style: 'currency',
              currency: 'USD'
            })

            const priceCompact = Intl.NumberFormat('en-US', {
              style: 'currency',
              currency: 'USD',
              notation: 'compact'
            })

            const formatedResult: CoinProps = {
              ...data.data,
              formatedPrice: price.format(Number(data.data.priceUsd)),
              formatedMarket: priceCompact.format(Number(data.data.marketCapUsd)),
              formatedVolume: priceCompact.format(Number(data.data.volumeUsd24Hr)),
            }
            setCoin(formatedResult)
            setLoading(false)
          })
      }
      catch (err) {
        console.error(err);
        navigate('/home')
      }
    }

    getCoin();
  }, [cripto])

  if (loading) {
    return (
      <div className={style.container}>
        <h1 className={style.center}>Carregando...</h1>
      </div>
    )
  }

  return (
    <div className={style.container}>
      <h2 className={style.center}>{coin?.name}</h2>
      <h2 className={style.center}>{coin?.symbol}</h2>

      <section className={style.content}>
        {coin && (
          <img
            src={`https://assets.coincap.io/assets/icons/${coin.symbol.toLowerCase()}@2x.png`}
            alt={coin.name}
            className={style.logo}
          />
        )}
        <h1>{coin?.name} | {coin?.symbol}</h1>
        <h3><strong>preço: </strong> {coin?.formatedPrice}</h3>
        <h3><strong>Mercado: </strong> {coin?.formatedMarket}</h3>
        <h3><strong>Volume: </strong> {coin?.formatedVolume}</h3>
        <h3><strong>Mudança 24h:  </strong><span className={Number(coin?.changePercent24Hr)
           > 0 ? style.profit : style.loss}>{Number(coin?.changePercent24Hr).toFixed(3)}</span></h3>

      </section>
    </div>
  )
}


