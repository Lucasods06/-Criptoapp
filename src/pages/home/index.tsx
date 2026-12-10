import styles from '../home/home.module.css'
import { BsSearch } from 'react-icons/bs'
import { Link, useNavigate } from 'react-router-dom'
import { useState, type FormEvent, useEffect } from 'react'

export interface CoinProps {
  id: string;
  name: string;
  symbol: string;
  priceUsd: string;
  changePercent24Hr: string;
  vwap24Hr: string;
  rank: string;
  supply: string;
  maxSupply: string;
  marketCapUsd: string;
  volumeUsd24Hr: string;
  explorer: string;
  formatedPrice?: string;
  formatedMarket?: string;
  formatedVolume?: string;
}

interface DataProps {
  data: CoinProps[];
}

export function Home() {
  const [input, setInput] = useState('');
  const [coins, setCoins] = useState<CoinProps[]>([]);
  const [offset, setOffset] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    getData()
  }, [offset])

  async function getData() {
    fetch(`https://rest.coincap.io/v3/assets?apiKey=6f1b38f34479184bd5b42d6d7efcd43268518c1f6c4928897b97fef38f2f3e82&limit=10&offset=${offset}`)
      .then(response => response.json())
      .then((data: DataProps) => {
        const coinsData = data.data

        const price = Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD'
        })

        const priceCompact = Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: 'USD',
          notation: 'compact'
        })

        const formatedResult: (CoinProps & { formatedPrice: string })[] = coinsData.map((item) => ({
          ...item,
          formatedPrice: price.format(Number(item.priceUsd)),
          formatedMarket: priceCompact.format(Number(item.marketCapUsd)),
          formatedVolume: priceCompact.format(Number(item.volumeUsd24Hr)),
        }))


        // console.log(formatedResult);
        const listCoins = [...coins, ...formatedResult]
        setCoins(listCoins);


      })
  } 

  function handleSubmit(e: FormEvent) {
    e.preventDefault()

    const crypto = input.trim()

    if (crypto !== "") {
      navigate(`/detail/${crypto}`)
    }
  }

  function handleGetMore() {
    if (offset === 0) {
      setOffset(10)
      return;
    }
    setOffset(offset + 10)
  }

  return (
    <main className={styles.container}>
      <form onSubmit={handleSubmit}>

        <input
          type="text"
          placeholder='Digite o nome da criptomoeda'
          value={input}
          onChange={(e) => setInput(e.target.value)}
        />

        <button type='submit'>
          <BsSearch size={30} color='#fff' />
        </button>

      </form>

      <table>
        <thead>
          <tr>
            <th>Criptomoeda</th>
            <th>Valor mercado</th>
            <th>Preço</th>
            <th>Volume</th>
            <th>Mudança(24h)</th>             
          </tr>
        </thead>
        <tbody id='tbody'>
          {coins.length > 0 && coins.map((item) => (

            <tr className={styles.tr} key={item.id}>
              <td className={styles.tdLabel} data-label="Criptomoeda">
                <div className={styles.name}>
                  <img className={styles.logo} src={`https://assets.coincap.io/assets/icons/${item.symbol.toLowerCase()}@2x.png`} alt={item.name} />
                  <Link to={`/detail/${item.id}`}>
                    <span>{item.name}</span> | {item.symbol}
                  </Link>
                </div>
              </td>

              <td className={styles.tdLabel} data-label="Valor mercado">
                <span>{item.formatedMarket}</span>
              </td>

              <td className={styles.tdLabel} data-label="Preço">
                <span>{item.formatedPrice}</span>
              </td>

              <td className={styles.tdLabel} data-label="volume">
                <span>{item.formatedVolume}</span>
              </td>

              <td className={Number(item.changePercent24Hr) > 0 ? styles.tdProfit : styles.tdLoss} data-label="Mudança(24h)">
                <span className={styles.change}>{Number(item.changePercent24Hr).toFixed(3)}</span>
              </td>
              
            </tr>

          ))}
        </tbody>
      </table>
      <button className={styles.btnMore} onClick={handleGetMore}>Carregar mais</button>
    </main>
  )
}


