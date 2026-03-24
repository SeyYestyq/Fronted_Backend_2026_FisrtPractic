import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { productsService } from '../api/productsService';
import ProductFormModal from '../components/ProductFormModal';

export default function Products() {
    const { user, logout } = useAuth();
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    // Modal state
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingProduct, setEditingProduct] = useState(null);

    const fetchProducts = async () => {
        try {
            setLoading(true);
            const data = await productsService.getAll();
            setProducts(data);
            setError('');
        } catch (err) {
            setError('Не удалось загрузить товары');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    const handleDelete = async (id) => {
        if (!window.confirm('Вы уверены, что хотите удалить этот товар?')) return;

        try {
            await productsService.delete(id);
            setProducts(products.filter(p => p.id !== id));
        } catch (err) {
            alert('Ошибка при удалении товара');
            console.error(err);
        }
    };

    const handleCreateClick = () => {
        setEditingProduct(null);
        setIsModalOpen(true);
    };

    const handleEditClick = (product) => {
        setEditingProduct(product);
        setIsModalOpen(true);
    };

    const handleSave = async (productData) => {
        try {
            if (editingProduct) {
                // Update
                const updatedProduct = await productsService.update(editingProduct.id, productData);
                setProducts(products.map(p => p.id === editingProduct.id ? updatedProduct : p));
            } else {
                // Create
                const newProduct = await productsService.create(productData);
                setProducts([...products, newProduct]);
            }
            setIsModalOpen(false);
        } catch (err) {
            alert('Ошибка при сохранении товара');
            console.error(err);
        }
    };

    return (
        <div className="container">
            <header className="header">
                <div>
                    <h1>Управление товарами</h1>
                    <p>Привет, {user?.first_name} {user?.last_name} ({user?.email}) - <b>{user?.role}</b></p>
                </div>
                <div style={{display: 'flex', gap: '10px'}}>
                    {user?.role === 'admin' && (
                        <button onClick={() => window.location.href = '/users'} className="btn-primary">Пользователи</button>
                    )}
                    <button onClick={logout} className="btn-danger">Выйти</button>
                </div>
            </header>

            <main>
                <div className="toolbar">
                    {(user?.role === 'admin' || user?.role === 'seller') && (
                        <button onClick={handleCreateClick} className="btn-primary">
                            + Добавить товар
                        </button>
                    )}
                </div>

                {error && <div className="error-message">{error}</div>}

                {loading ? (
                    <div className="loading">Загрузка товаров...</div>
                ) : (
                    <div className="table-container">
                        <table className="products-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Название</th>
                                    <th>Категория</th>
                                    <th>Цена</th>
                                    <th>Остаток</th>
                                    <th>Действия</th>
                                </tr>
                            </thead>
                            <tbody>
                                {products.length === 0 ? (
                                    <tr>
                                        <td colSpan="6" className="text-center">Товаров нет</td>
                                    </tr>
                                ) : (
                                    products.map(product => (
                                        <tr key={product.id}>
                                            <td>{product.id}</td>
                                            <td>
                                                <strong>{product.title}</strong>
                                                <div className="text-muted small">{product.description}</div>
                                            </td>
                                            <td><span className="badge">{product.category}</span></td>
                                            <td>{product.price} ₽</td>
                                            <td>{product.stock} шт.</td>
                                            <td className="actions">
                                                {(user?.role === 'admin' || user?.role === 'seller') && (
                                                    <button onClick={() => handleEditClick(product)} className="btn-icon">изменить</button>
                                                )}
                                                {user?.role === 'admin' && (
                                                    <button onClick={() => handleDelete(product.id)} className="btn-icon">удалить</button>
                                                )}
                                            </td>
                                        </tr>
                                    ))
                                )}
                            </tbody>
                        </table>
                    </div>
                )}
            </main>

            {isModalOpen && (
                <ProductFormModal
                    product={editingProduct}
                    onClose={() => setIsModalOpen(false)}
                    onSave={handleSave}
                />
            )}
        </div>
    );
}
