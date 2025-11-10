import React, { useState, useEffect, useRef } from "react";
import produtos from "./produtos.json";
import "bootstrap/dist/css/bootstrap.min.css";

function App() {
  const [codigo, setCodigo] = useState("");
  const [produto, setProduto] = useState(null);
  const [historico, setHistorico] = useState(
    JSON.parse(localStorage.getItem("historico")) || []
  );
  const [mostrarHistorico, setMostrarHistorico] = useState(false);
  const [loading, setLoading] = useState(false);

  const inputRef = useRef(null);

  useEffect(() => {
    inputRef.current.focus();
  }, []);

  const buscarProduto = () => {
    if (!codigo.trim()) {
      alert("Digite ou escaneie um código de barras!");
      return;
    }

    setLoading(true);

    setTimeout(() => {
      const encontrado = produtos.find((p) => p.codigo === codigo.trim());
      setProduto(encontrado || null);

      if (encontrado) {
        const jaExiste = historico.some((item) => item.codigo === encontrado.codigo);
        const novoHistorico = jaExiste
          ? historico
          : [...historico, encontrado].slice(-10);

        setHistorico(novoHistorico);
        localStorage.setItem("historico", JSON.stringify(novoHistorico));
      }

      setLoading(false);
      setCodigo(""); 
      inputRef.current.focus();
    }, 300);
  };

  const handleKeyPress = (e) => {
    if (e.key === "Enter") buscarProduto();
  };

  return (
    <div
      className="container py-5"
      style={{
        backgroundColor: "#f9fafb",
        minHeight: "100vh",
        fontFamily: "Segoe UI, sans-serif",
        position: "relative",
      }}
    >
      {/* Cabeçalho */}
      <header className="text-center mb-5">
        <h1
          style={{
            color: "#1e3a8a",
            fontWeight: "bold",
            fontSize: "2.5rem",
            textTransform: "uppercase",
          }}
        >
          Consulta.<span style={{ color: "#f97316" }}>JA</span>
        </h1>
        <p className="text-secondary mb-0">Preços de atacado</p>
        <p className="text-secondary">
          Consulte preços e informações de produtos com rapidez
        </p>
      </header>

      {/* Formulário de busca */}
      <div className="d-flex justify-content-center mb-4 flex-wrap">
        <input
          type="text"
          placeholder="Digite ou escaneie o código de barras"
          className="form-control"
          value={codigo}
          onChange={(e) => setCodigo(e.target.value)}
          onKeyPress={handleKeyPress}
          style={{
            maxWidth: "350px",
            fontSize: "1.1rem",
            padding: "10px",
          }}
          ref={inputRef}
        />
        <button
          className="btn ms-2"
          style={{
            backgroundColor: "#f97316",
            color: "white",
            fontWeight: "bold",
            padding: "10px 20px",
            fontSize: "1.1rem",
            borderRadius: "8px",
          }}
          onClick={buscarProduto}
        >
          Buscar
        </button>
      </div>

      {/* Resultado da consulta */}
      {loading && (
        <p className="text-center fw-bold" style={{ color: "#1e3a8a" }}>
          Carregando...
        </p>
      )}

      {produto && !loading && (
        <div
          className="card mx-auto shadow product-card"
          style={{
            maxWidth: "450px",
            border: "none",
            borderRadius: "12px",
            transition: "transform 0.2s, box-shadow 0.2s",
          }}
        >
          <div className="card-body text-center">
            <img
              src={produto.imagem}
              alt={produto.nome}
              className="img-fluid mb-3"
              style={{
                borderRadius: "10px",
                maxHeight: "200px",
                objectFit: "contain",
              }}
            />
            <h3
              className="card-title mb-2"
              style={{ color: "#1e3a8a", fontWeight: "bold" }}
            >
              {produto.nome}
            </h3>
            <p className="text-muted">{produto.descricao}</p>
            <p
              className="fw-bold"
              style={{ fontSize: "1.3rem", color: "#f97316" }}
            >
              R$ {produto.preco.toFixed(2)}
            </p>
          </div>
        </div>
      )}

      {!produto && codigo && !loading && (
        <p
          className="text-center mt-4 fw-bold"
          style={{ color: "red", fontSize: "1.1rem" }}
        >
          Produto não encontrado!
        </p>
      )}

      {/* Botão flutuante do histórico */}
      <button
        onClick={() => setMostrarHistorico(!mostrarHistorico)}
        className="btn shadow"
        style={{
          position: "fixed",
          bottom: "25px",
          right: "25px",
          backgroundColor: "#1e3a8a",
          color: "white",
          borderRadius: "50px",
          padding: "12px 18px",
          fontWeight: "bold",
          fontSize: "0.95rem",
          zIndex: 1000,
        }}
        aria-label="Abrir histórico de produtos"
      >
        🕓 Histórico
      </button>

      {/* Painel flutuante do histórico */}
      {mostrarHistorico && (
        <div
          className="shadow-lg p-3 bg-white rounded"
          style={{
            position: "fixed",
            bottom: "80px",
            right: "25px",
            width: "90%",
            maxWidth: "300px",
            maxHeight: "400px",
            overflowY: "auto",
            borderRadius: "12px",
            zIndex: 1001,
            animation: "fadeIn 0.3s ease",
          }}
        >
          <div className="d-flex justify-content-between align-items-center mb-2">
            <h5 style={{ color: "#1e3a8a", fontWeight: "bold", marginBottom: 0 }}>
              Histórico ({historico.length}/10)
            </h5>
            <button
              className="btn btn-sm"
              style={{
                backgroundColor: "#f97316",
                color: "white",
                fontSize: "0.8rem",
              }}
              onClick={() => {
                localStorage.removeItem("historico");
                setHistorico([]);
                setMostrarHistorico(false);
              }}
            >
              Limpar
            </button>
          </div>

          {historico.length === 0 ? (
            <p style={{ textAlign: "center", color: "#666", fontSize: "0.9rem" }}>
              Nenhum produto consultado ainda
            </p>
          ) : (
            historico
              .slice()
              .reverse()
              .map((item, index) => (
                <div
                  key={index}
                  className="d-flex align-items-center mb-2 p-2 border rounded history-card"
                  style={{
                    cursor: "pointer",
                    transition: "transform 0.2s, box-shadow 0.2s",
                  }}
                  onClick={() => {
                    setProduto(item);
                    setMostrarHistorico(false);
                  }}
                >
                  <img
                    src={item.imagem}
                    alt={item.nome}
                    style={{
                      width: "45px",
                      height: "45px",
                      objectFit: "contain",
                      borderRadius: "8px",
                      marginRight: "10px",
                    }}
                  />
                  <div style={{ textAlign: "left" }}>
                    <p
                      className="m-0 fw-bold"
                      style={{ fontSize: "0.9rem", color: "#1e3a8a" }}
                    >
                      {item.nome}
                    </p>
                    <p
                      className="m-0"
                      style={{ color: "#f97316", fontSize: "0.85rem" }}
                    >
                      R$ {item.preco.toFixed(2)}
                    </p>
                  </div>
                </div>
              ))
          )}
        </div>
      )}

      {/* Rodapé */}
      <footer className="text-center mt-5 text-secondary small">
        Desenvolvido por <strong>Marlon.Marquezim</strong> • Projeto{" "}
        <strong>INOVASE - ConsultaJá</strong>
      </footer>

      {/* Estilos adicionais */}
      <style>{`
        .product-card:hover, .history-card:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 20px rgba(0,0,0,0.2);
        }

        @keyframes fadeIn {
          from {opacity: 0; transform: translateY(10px);}
          to {opacity: 1; transform: translateY(0);}
        }

        @media (max-width: 576px) {
          .product-card {
            width: 100%;
          }
        }
      `}</style>
    </div>
  );
}

export default App;
