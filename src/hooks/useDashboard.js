import { useState, useEffect, useCallback } from 'react';
import { produtoService } from '../service/produtoService.js';
import { usuarioService } from '../service/usuarioService.js';
import { supabase } from '../lib/supabase.js';

const NOVO_PRODUTO_INICIAL = {
  nome: '',
  marca: '',
  categoria: '',
  quantidade: 1,
  foto: null
};

export const useDashboardController = () => {
  const [user, setUser] = useState(null);
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  // true enquanto verifica se já existe sessão salva (evita "piscar" a tela de login)
  const [checkingSession, setCheckingSession] = useState(true);
  const [isMobile, setIsMobile] = useState(false);
  const [produtos, setProdutos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  // false até a primeira carga terminar (para mostrar esqueleto em vez de "nenhum item")
  const [produtosCarregados, setProdutosCarregados] = useState(false);
  const [usuariosCarregados, setUsuariosCarregados] = useState(false);
  const [showCadastroFuncionario, setShowCadastroFuncionario] = useState(false);
  const [novoProduto, setNovoProduto] = useState(NOVO_PRODUTO_INICIAL);

  const carregarUsuarios = useCallback(async () => {
    if (!user || user.role !== 'ADMIN') return;

    try {
      const data = await usuarioService.listarUsuarios();
      if (data) {
        setUsuarios(data);
      }
    } catch (error) {
      console.error('Erro ao carregar usuários:', error);
    } finally {
      setUsuariosCarregados(true);
    }
  }, [user]);

  const carregarProdutos = useCallback(async () => {
    if (!user) return;

    try {
      const data = await produtoService.listarProdutos();
      if (data) {
        setProdutos(data);
      }
    } catch (error) {
      console.error('Erro ao carregar produtos:', error);
      setProdutos([]);
    } finally {
      setProdutosCarregados(true);
    }
  }, [user]);

  useEffect(() => {
    const sincronizarSessao = async (authUserId) => {
      const perfilCompleto = await usuarioService.obterPerfilAtual(authUserId);

      if (perfilCompleto) {
        setUser(perfilCompleto);
        setIsLoggedIn(true);
      } else {
        setUser(null);
        setIsLoggedIn(false);
      }
    };

    supabase.auth
      .getSession()
      .then(async ({ data: { session } }) => {
        if (session?.user) {
          await sincronizarSessao(session.user.id);
        }
      })
      .catch((error) => console.error('Erro ao verificar sessão:', error))
      .finally(() => setCheckingSession(false));

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        sincronizarSessao(session.user.id);
      } else {
        setUser(null);
        setIsLoggedIn(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (user && user.role === 'ADMIN') {
      carregarUsuarios();
    }
  }, [user, carregarUsuarios]);

  useEffect(() => {
    if (user) {
      carregarProdutos();
    }
  }, [user, carregarProdutos]);

  useEffect(() => {
    const checkScreenSize = () => {
      const mobile = window.innerWidth < 1024;
      setIsMobile(mobile);
      setIsSidebarOpen(!mobile);
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  const handleLogin = useCallback(async (email, senha) => {
    try {
      const response = await usuarioService.login(email, senha);

      if (response.success) {
        const authUser = response.data.usuario;

        const dadosUsuario = {
          id: authUser.id,
          email: authUser.email,
          role: authUser.user_metadata?.role || 'user',
          nome: authUser.user_metadata?.nome || ''
        };

        setUser(dadosUsuario);
        setIsLoggedIn(true);
      } else {
        throw new Error(response.message);
      }
    } catch (error) {
      if (error.name === 'TypeError' || error.message.includes('fetch')) {
        throw new Error('Erro de conexão. Verifique sua internet ou o status do Supabase.');
      }

      throw new Error(error.message || 'Erro inesperado no login.');
    }
  }, []);

  const handleLogout = useCallback(async () => {
    await supabase.auth.signOut();
    setUser(null);
    setIsLoggedIn(false);
    setCurrentPage('dashboard');
    setIsSidebarOpen(false);
  }, []);

  // As funções abaixo não mostram alert/confirm: lançam erro ou retornam o resultado,
  // e a interface decide como avisar o usuário (toasts e diálogos do painel).
  const handleCadastrarProduto = useCallback(async () => {
    const nome = novoProduto.nome?.trim();
    const marca = novoProduto.marca?.trim();
    const categoria = novoProduto.categoria?.trim();
    const quantidade = Number(novoProduto.quantidade);

    if (!nome || !marca || !categoria || !Number.isFinite(quantidade) || quantidade < 0) {
      throw new Error('Preencha nome, marca, categoria e uma quantidade válida.');
    }

    const dadosProduto = { nome, marca, categoria, quantidade, usuario_id: user.id };

    if (novoProduto.foto && typeof novoProduto.foto === 'object') {
      dadosProduto.foto = await produtoService.uploadFoto(novoProduto.foto);
    }

    const criado = await produtoService.criarProduto(dadosProduto);
    setNovoProduto(NOVO_PRODUTO_INICIAL);
    await carregarProdutos();
    return criado;
  }, [novoProduto, carregarProdutos, user]);

  const handleDeleteUsuario = useCallback(async (id) => {
    if (id === user?.id) {
      throw new Error('Você não pode excluir o seu próprio usuário.');
    }
    await usuarioService.deletar(id);
    await carregarUsuarios();
  }, [carregarUsuarios, user]);

  const handleDeleteProduto = useCallback(async (id) => {
    await produtoService.deletar(id);
    await carregarProdutos();
  }, [carregarProdutos]);

  return {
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
  };
};