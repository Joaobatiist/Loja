import React, { useCallback, useEffect } from 'react';
import '../style/painel.css';
import { useDashboardController } from '../hooks/useDashboard';
import {
  LoginForm,
  Sidebar,
  Header,
  DashboardContent,
  GerenciarProdutos,
  GerenciarUsuarios
} from '../componets/dashboard';
import CadastroForm from '../componets/dashboard/CadastroForm';
import CadastroFuncionario from '../componets/dashboard/CadastroFuncionario';
import { EmptyState, PainelUIProvider, usePainelFeedback } from '../componets/dashboard/ui';

const Dashboard = () => {
  const feedback = usePainelFeedback();
  const {
    user,
    currentPage,
    setCurrentPage,
    isSidebarOpen,
    setIsSidebarOpen,
    isLoggedIn,
    checkingSession,
    isMobile,
    produtos,
    usuarios,
    produtosCarregados,
    usuariosCarregados,
    showCadastroFuncionario,
    setShowCadastroFuncionario,
    novoProduto,
    setNovoProduto,
    handleLogin,
    handleLogout,
    handleCadastrarProduto,
    handleDeleteUsuario,
    handleDeleteProduto,
    carregarUsuarios,
    carregarProdutos
  } = useDashboardController();

  const navigate = useCallback((page) => {
    setCurrentPage(page);
    if (isMobile) setIsSidebarOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [setCurrentPage, isMobile, setIsSidebarOpen]);

  // Fecha o menu lateral do celular com ESC
  useEffect(() => {
    if (!isMobile || !isSidebarOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && setIsSidebarOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isMobile, isSidebarOpen, setIsSidebarOpen]);

  if (!isLoggedIn) return <LoginForm onLogin={handleLogin} checkingSession={checkingSession} />;

  const isAdmin = user?.role === 'ADMIN';

  return (
    <PainelUIProvider feedback={feedback}>
      <div className="pn-root">
        <Sidebar
          user={user}
          currentPage={currentPage}
          setCurrentPage={navigate}
          isSidebarOpen={isMobile ? isSidebarOpen : true}
          setIsSidebarOpen={setIsSidebarOpen}
          isMobile={isMobile}
          handleLogout={handleLogout}
          produtosCount={produtos.length}
        />
        {isMobile && isSidebarOpen && <div className="pn-sidebar-overlay" onClick={() => setIsSidebarOpen(false)} />}

        <div className="pn-main">
          <Header currentPage={currentPage} setIsSidebarOpen={setIsSidebarOpen} isMobile={isMobile} user={user} />

          <main className="pn-content">
            {currentPage === 'dashboard' && (
              <DashboardContent
                produtos={produtos}
                usuarios={usuarios}
                user={user}
                carregado={produtosCarregados}
                onNavigate={navigate}
                onCadastrarFuncionario={() => setShowCadastroFuncionario(true)}
              />
            )}

            {currentPage === 'cadastrar-produto' && (
              <CadastroForm
                novoProduto={novoProduto}
                setNovoProduto={setNovoProduto}
                onSubmit={handleCadastrarProduto}
                produtos={produtos}
                onNavigate={navigate}
              />
            )}

            {currentPage === 'gerenciar-produtos' && (
              <GerenciarProdutos
                produtos={produtos}
                carregado={produtosCarregados}
                onDeleteProduto={handleDeleteProduto}
                onProdutoUpdated={carregarProdutos}
                onNavigate={navigate}
              />
            )}

            {currentPage === 'gerenciar-usuarios' && (
              isAdmin ? (
                <GerenciarUsuarios
                  usuarios={usuarios}
                  carregado={usuariosCarregados}
                  user={user}
                  onDeleteUsuario={handleDeleteUsuario}
                  onUpdateUsuario={carregarUsuarios}
                  onNovoUsuario={() => setShowCadastroFuncionario(true)}
                />
              ) : (
                <div className="pn-page">
                  <section className="pn-card">
                    <EmptyState
                      icon="fa-lock"
                      title="Acesso restrito"
                      text="Apenas administradores podem gerenciar usuários."
                      action={<button type="button" className="pn-btn pn-btn--primary" onClick={() => navigate('dashboard')}>Voltar à visão geral</button>}
                    />
                  </section>
                </div>
              )
            )}
          </main>
        </div>

        {showCadastroFuncionario && user && (
          <CadastroFuncionario
            user={user}
            onClose={() => setShowCadastroFuncionario(false)}
            onSuccess={() => {
              carregarUsuarios();
              setShowCadastroFuncionario(false);
            }}
          />
        )}
      </div>
    </PainelUIProvider>
  );
};

export default Dashboard;
