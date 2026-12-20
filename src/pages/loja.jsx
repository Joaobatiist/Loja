import React, { useCallback } from 'react';
import '../style/vitrine.css';
import LojasParceiras from '../componets/lojasParceiras/index.jsx';
import { useLojaController } from '../hooks/useLoja.js';
import {
  Header,
  Hero,
  ComoFunciona,
  ProductFilters,
  ProductList,
  ProductListSkeleton,
  Pagination,
  Catalog,
  Sobre,
  Contato,
  Footer,
  Toast
} from '../componets/loja';

function Loja() {
  const {
    cartItems,
    searchTerm,
    setSearchTerm,
    selectedCategory,
    setSelectedCategory,
    isCartOpen,
    setIsCartOpen,
    isMenuOpen,
    produtos,
    loading,
    currentPage,
    productsPerPage,
    categories,
    filteredProducts,
    currentProducts,
    totalPages,
    toast,
    handleAddToCart,
    handleRemoveItem,
    handleUpdateQuantity,
    handleClearCart,
    handleClearFilters,
    handleToggleMenu,
    handlePageChange
  } = useLojaController();

  const openCart = useCallback(() => setIsCartOpen(true), [setIsCartOpen]);
  const closeCart = useCallback(() => setIsCartOpen(false), [setIsCartOpen]);

  const inicio = filteredProducts.length === 0 ? 0 : (currentPage - 1) * productsPerPage + 1;
  const fim = Math.min(currentPage * productsPerPage, filteredProducts.length);

  return (
    <div className="lt-root">
      <a href="#produtos" className="lt-skip">Pular para os produtos</a>

      <Header
        onToggleCart={openCart}
        cartCount={cartItems.length}
        isMenuOpen={isMenuOpen}
        onToggleMenu={handleToggleMenu}
      />

      <main>
        <Hero
          loading={loading}
          totalProdutos={produtos.length}
          totalCategorias={Math.max(categories.length - 1, 0)}
        />

        <ComoFunciona />

        <section id="produtos" className="lt-section">
          <div className="lt-container">
            <div className="lt-section__head lt-section__head--row">
              <div>
                <span className="lt-kicker">Catálogo</span>
                <h2 className="lt-title">Nossos produtos</h2>
              </div>
              {!loading && (
                <p className="lt-results" aria-live="polite">
                  {filteredProducts.length === 0
                    ? 'Nenhum resultado'
                    : `Mostrando ${inicio}–${fim} de ${filteredProducts.length} ${filteredProducts.length === 1 ? 'produto' : 'produtos'}`}
                </p>
              )}
            </div>

            <ProductFilters
              searchTerm={searchTerm}
              onSearchChange={setSearchTerm}
              categories={categories}
              selectedCategory={selectedCategory}
              onSelectCategory={setSelectedCategory}
            />

            {loading ? (
              <ProductListSkeleton />
            ) : (
              <>
                <ProductList
                  products={currentProducts}
                  onAddToCart={handleAddToCart}
                  onOpenCart={openCart}
                  cartItems={cartItems}
                  onClearFilters={handleClearFilters}
                />
                <Pagination currentPage={currentPage} totalPages={totalPages} onPageChange={handlePageChange} />
              </>
            )}
          </div>
        </section>

        <Sobre />
        <LojasParceiras />
        <Contato />
      </main>

      <Footer />

      <Catalog
        cartItems={cartItems}
        onRemoveItem={handleRemoveItem}
        onUpdateQuantity={handleUpdateQuantity}
        onClearCart={handleClearCart}
        isOpen={isCartOpen}
        onClose={closeCart}
      />

      {cartItems.length > 0 && !isCartOpen && (
        <button type="button" className="lt-fab" onClick={openCart} aria-label={`Ver lista de orçamento (${cartItems.length} itens)`}>
          <i className="fa-solid fa-clipboard-list" aria-hidden="true"></i>
          <span>Ver orçamento</span>
          <span className="lt-fab__count">{cartItems.length}</span>
        </button>
      )}

      <Toast toast={isCartOpen ? null : toast} onAction={openCart} />
    </div>
  );
}

export default Loja;
