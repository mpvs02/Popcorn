import { useState, useEffect } from 'react';
import Cartao from './components/Cartao.jsx';

function App() {
  // Que separador está aberto: 'pesquisa' ou 'lista'
  const [vista, setVista] = useState('pesquisa');

  // Pesquisa
  const [texto, setTexto] = useState('');
  const [resultados, setResultados] = useState([]);
  const [mensagem, setMensagem] = useState('');

  // Lista "Quero ver" (começa com o que está guardado no telemóvel)
  const [lista, setLista] = useState(JSON.parse(localStorage.getItem('queroVer')) || []);

  // Estamos com internet?
  const [online, setOnline] = useState(navigator.onLine);

  // Pedido de instalação que o Chrome nos dá (null = não há botão)
  const [pedidoInstalacao, setPedidoInstalacao] = useState(null);

  // Sempre que a lista muda, guarda-a no telemóvel
  useEffect(function () {
    localStorage.setItem('queroVer', JSON.stringify(lista));
  }, [lista]);

  // Fica atento a quando a internet vai e volta
  useEffect(function () {
    window.addEventListener('online', function () {
      setOnline(true);
    });
    window.addEventListener('offline', function () {
      setOnline(false);
    });
  }, []);

  // O Chrome avisa quando a app pode ser instalada: guardamos esse aviso
  useEffect(function () {
    // Se o aviso chegou antes de a app arrancar, já está guardado no main.jsx
    if (window.pedidoInstalacao) {
      setPedidoInstalacao(window.pedidoInstalacao);
    }
    window.addEventListener('beforeinstallprompt', function (e) {
      setPedidoInstalacao(e);
    });
  }, []);

  // Botão "Instalar app"
  function instalar() {
    pedidoInstalacao.prompt();
    pedidoInstalacao.userChoice.then(function () {
      window.pedidoInstalacao = null;
      setPedidoInstalacao(null);
    });
  }

  // Pesquisa na API do TVmaze
  function pesquisar(e) {
    e.preventDefault();
    setMensagem('Searching…');
    setResultados([]);

    fetch('https://api.tvmaze.com/search/shows?q=' + encodeURIComponent(texto))
      .then(function (resposta) {
        return resposta.json();
      })
      .then(function (dados) {
        // Fica só com o que precisamos de cada série
        const series = [];
        for (let i = 0; i < dados.length; i++) {
          const show = dados[i].show;
          series.push({
            id: show.id,
            nome: show.name,
            ano: show.premiered ? show.premiered.slice(0, 4) : '—',
            imagem: show.image ? show.image.medium : '',
            link: show.url
          });
        }
        setResultados(series);
        setMensagem(series.length === 0 ? 'No series found.' : '');
      })
      .catch(function () {
        setMensagem('Search needs an internet connection. Your Watchlist is still available.');
      });
  }

  function estaNaLista(serie) {
    for (let i = 0; i < lista.length; i++) {
      if (lista[i].id === serie.id) return true;
    }
    return false;
  }

  // Guarda a série, ou tira-a se já estiver na lista
  function guardar(serie) {
    if (estaNaLista(serie)) {
      const novaLista = lista.filter(function (s) {
        return s.id !== serie.id;
      });
      setLista(novaLista);
    } else {
      setLista(lista.concat([serie]));
    }
  }

  // Abre o menu de partilha do telemóvel
  function partilhar(serie) {
    if (navigator.share) {
      navigator.share({ title: serie.nome, text: 'Check out this series: ' + serie.nome, url: serie.link });
    } else {
      navigator.clipboard.writeText(serie.link);
      alert('This browser has no share menu. Link copied!');
    }
  }

  // Mostra uma notificação daqui a 10 segundos (só funciona com a app aberta)
  function lembrar(serie) {
    Notification.requestPermission().then(function (permissao) {
      if (permissao !== 'granted') {
        alert('No permission to show notifications.');
        return;
      }
      alert('Reminder set: you will get a notification in 10 seconds.');
      setTimeout(function () {
        new Notification('🍿 Popcorn', { body: 'Don\'t forget to watch "' + serie.nome + '"!' });
      }, 10000);
    });
  }

  return (
    <div className="flex min-h-screen flex-col">
      <header className="flex items-center justify-between p-4">
        <h1 className="m-0 text-2xl font-bold">🍿 Popcorn</h1>
        <span className={'rounded-full px-2.5 py-1 text-xs ' + (online ? 'bg-verde' : 'bg-vermelho')}>
          {online ? 'online' : 'offline'}
        </span>
      </header>

      {/* Só aparece nos browsers que permitem instalar com um botão (ex.: Chrome) */}
      {pedidoInstalacao && (
        <button
          onClick={instalar}
          className="mx-4 mb-3 cursor-pointer rounded-[10px] bg-amarelo px-3.5 py-3 font-semibold text-fundo"
        >
          Install app
        </button>
      )}

      {/* Separadores */}
      <nav className="flex gap-2 px-4">
        <button
          onClick={function () { setVista('pesquisa'); }}
          className={'flex-1 cursor-pointer rounded-[10px] px-3.5 py-3 font-semibold ' +
            (vista === 'pesquisa' ? 'bg-amarelo text-fundo' : 'bg-cartao text-texto')}
        >
          Search
        </button>
        <button
          onClick={function () { setVista('lista'); }}
          className={'flex-1 cursor-pointer rounded-[10px] px-3.5 py-3 font-semibold ' +
            (vista === 'lista' ? 'bg-amarelo text-fundo' : 'bg-cartao text-texto')}
        >
          Watchlist ({lista.length})
        </button>
      </nav>

      <main className="flex-1 p-4">
        {vista === 'pesquisa' && (
          <section>
            <form onSubmit={pesquisar} className="flex gap-2">
              <input
                type="search"
                value={texto}
                onChange={function (e) { setTexto(e.target.value); }}
                placeholder="E.g. The Office, Dark, Friends…"
                aria-label="Series name"
                autoComplete="off"
                required
                className="min-w-0 flex-1 rounded-[10px] bg-white p-3 text-base text-black"
              />
              <button className="cursor-pointer rounded-[10px] bg-amarelo px-3.5 py-3 font-semibold text-fundo">
                Search
              </button>
            </form>

            <p className="my-3.5 text-sm text-suave">{mensagem}</p>

            <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3.5">
              {resultados.map(function (serie) {
                return (
                  <Cartao
                    key={serie.id}
                    serie={serie}
                    naLista={estaNaLista(serie)}
                    onLista={guardar}
                    onPartilhar={partilhar}
                    onLembrar={lembrar}
                  />
                );
              })}
            </div>
          </section>
        )}

        {vista === 'lista' && (
          <section>
            <p className="my-3.5 text-sm text-suave">Your list is saved on your phone and opens even without internet.</p>

            {lista.length === 0 && <p className="my-3.5 text-sm text-suave">You haven't saved any series yet.</p>}

            <div className="grid grid-cols-[repeat(auto-fill,minmax(150px,1fr))] gap-3.5">
              {lista.map(function (serie) {
                return (
                  <Cartao
                    key={serie.id}
                    serie={serie}
                    naLista={true}
                    onLista={guardar}
                    onPartilhar={partilhar}
                    onLembrar={lembrar}
                  />
                );
              })}
            </div>
          </section>
        )}
      </main>

      <footer className="p-4 text-center text-xs text-suave">
        Data: <a href="https://www.tvmaze.com" target="_blank" rel="noopener" className="text-amarelo underline">TVmaze</a> (CC BY-SA)
      </footer>
    </div>
  );
}

export default App;
