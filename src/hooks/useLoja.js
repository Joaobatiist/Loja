import { useCallback, useDeferredValue, useEffect, useMemo, useState } from 'react';
import { produtoService } from '../service/produtoService.js';

const PRODUCTS_PER_PAGE = 24; // divisível por 2, 3 e 4 colunas: a última linha nunca fica com card sobrando
const CART_STORAGE_KEY = 'limpatech:carrinho';

const carregarCarrinhoSalvo = () => {
  try {
    const salvo = JSON.parse(localStorage.getItem(CART_STORAGE_KEY));
    return Array.isArray(salvo) ? salvo : [];
  } catch {
    return [];
  }
};

const formatarProdutos = (produtos) => {
  return produtos.map((produto) => ({
    id: produto.id,
    brand: produto.marca,
    name: produto.nome,
    category: produto.categoria,
    image: produto.foto || null, // sem foto: o card mostra um ícone
    // Pré-calculado uma vez para não repetir toLowerCase a cada tecla digitada
    searchText: `${produto.nome ?? ''} ${produto.marca ?? ''}`.toLowerCase()
  }));
};

export const useLojaController = () => {
  const [cartItems, setCartItems] = useState(carregarCarrinhoSalvo);
  const [toast, setToast] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Todas');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [produtos, setProdutos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const carregarProdutos = async () => {
      try {
        const data = await produtoService.listarProdutos();

        if (data && Array.isArray(data)) {
          setProdutos(formatarProdutos(data));
        } else {
          setProdutos([]);
        }
      } catch (error) {
        console.error('Erro ao buscar produtos do Supabase:', error);
        setProdutos([]);
      } finally {
        setLoading(false);
      }
    };

    carregarProdutos();
  }, []);

  // Mantém a lista de orçamento ao recarregar a página
  useEffect(() => {
    try {
      const enxuto = cartItems.map(({ id, name, brand, category, image, quantity }) => ({
        id, name, brand, category, image, quantity
      }));
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(enxuto));
    } catch {
      // armazenamento cheio ou bloqueado: segue sem persistir
    }
  }, [cartItems]);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 2600);
    return () => clearTimeout(timer);
  }, [toast]);

  const handleAddToCart = useCallback((productToAdd) => {
    setToast({ id: Date.now(), text: `${productToAdd.name} adicionado à lista` });
    setCartItems((prevItems) => {
      const exists = prevItems.some((item) => item.id === productToAdd.id);

      if (exists) {
        return prevItems.map((item) =>
          item.id === productToAdd.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }

      return [...prevItems, { ...productToAdd, quantity: 1 }];
    });
  }, []);

  const handleRemoveItem = useCallback((productId) => {
    setCartItems((prevItems) => prevItems.filter((item) => item.id !== productId));
  }, []);

  const handleUpdateQuantity = useCallback((id, newQuantity) => {
    const safeQuantity = newQuantity > 0 ? newQuantity : 1;

    setCartItems((prevItems) =>
      prevItems.map((item) =>
        item.id === id ? { ...item, quantity: safeQuantity } : item
      )
    );
  }, []);

  const handleClearCart = useCallback(() => setCartItems([]), []);

  const handleClearFilters = useCallback(() => {
    setSearchTerm('');
    setSelectedCategory('Todas');
  }, []);

  const handleToggleMenu = useCallback((state) => {
    if (state !== undefined) {
      setIsMenuOpen(state);
      return;
    }

    setIsMenuOpen((current) => !current);
  }, []);

  const categories = useMemo(
    () => ['Todas', ...new Set(produtos.map((produto) => produto.category))],
    [produtos]
  );

  // O input atualiza na hora; a filtragem/renderização da lista fica em segundo plano
  const deferredSearchTerm = useDeferredValue(searchTerm);

  const filteredProducts = useMemo(() => {
    const search = deferredSearchTerm.trim().toLowerCase();

    return produtos.filter((product) => {
      const matchesCategory = selectedCategory === 'Todas' || product.category === selectedCategory;
      return matchesCategory && (!search || product.searchText.includes(search));
    });
  }, [deferredSearchTerm, selectedCategory, produtos]);

  useEffect(() => {
    setCurrentPage(1);
  }, [deferredSearchTerm, selectedCategory]);

  const totalPages = Math.ceil(filteredProducts.length / PRODUCTS_PER_PAGE);
  const indexOfLastProduct = currentPage * PRODUCTS_PER_PAGE;
  const indexOfFirstProduct = indexOfLastProduct - PRODUCTS_PER_PAGE;
  const currentProducts = filteredProducts.slice(indexOfFirstProduct, indexOfLastProduct);

  const handlePageChange = useCallback((pageNumber) => {
    setCurrentPage(pageNumber);

    if (typeof window !== 'undefined') {
      const element = document.getElementById('produtos');
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  }, []);

  return {
    cartItems,
    searchTerm,
    setSearchTerm,
    selectedCategory,
    setSelectedCategory,
    isCartOpen,
    setIsCartOpen,
    isMenuOpen,
    setIsMenuOpen,
    produtos,
    loading,
    currentPage,
    setCurrentPage,
    productsPerPage: PRODUCTS_PER_PAGE,
    categories,
    filteredProducts,
    currentProducts,
    totalPages,
    toast,
    handleAddToCart,
    handleRemoveItem,
    handleClearCart,
    handleClearFilters,
    handleUpdateQuantity,
    handleToggleMenu,
    handlePageChange
  };
};