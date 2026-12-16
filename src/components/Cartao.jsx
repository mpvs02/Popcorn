// Cartão de cada série (usado na pesquisa e na lista "Quero ver")
function Cartao({ serie, naLista, onLista, onPartilhar, onLembrar }) {
  return (
    <article className="flex flex-col overflow-hidden rounded-xl bg-cartao">
      <img
        src={serie.imagem}
        alt={serie.imagem ? 'Poster for ' + serie.nome : ''}
        loading="lazy"
        className="aspect-[2/3] w-full bg-botao object-cover"
      />

      <div className="flex flex-1 flex-col gap-1.5 p-2.5">
        <h3 className="m-0 text-[0.95rem] font-bold">{serie.nome}</h3>
        <small className="text-suave">{serie.ano}</small>

        <div className="mt-auto flex flex-wrap gap-1.5">
          <button
            onClick={function () { onLista(serie); }}
            className="flex-1 cursor-pointer rounded-[10px] bg-amarelo px-2.5 py-2 text-[0.8rem] font-semibold text-fundo"
          >
            {naLista ? '✓ On list' : '+ List'}
          </button>
          <button
            onClick={function () { onPartilhar(serie); }}
            className="flex-1 cursor-pointer rounded-[10px] bg-botao px-2.5 py-2 text-[0.8rem] font-medium text-texto"
          >
            Share
          </button>
          <button
            onClick={function () { onLembrar(serie); }}
            className="flex-1 cursor-pointer rounded-[10px] bg-botao px-2.5 py-2 text-[0.8rem] font-medium text-texto"
          >
            Remind me
          </button>
        </div>
      </div>
    </article>
  );
}

export default Cartao;
