import React, { useEffect, useState } from "react";
import { Plus, Store, RefreshCw } from "lucide-react";
import "./CatalogsPage.scss";

import CatalogsList from "../../components/CatalogsList";
import CatalogModal from "../../components/CatalogModal";
import { api } from "../../api";

export default function CatalogsPage() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);

    const [modalOpen, setModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState("create"); // create | edit
    const [editingItem, setEditingItem] = useState(null);

    useEffect(() => {
        loadCatalogs();
    }, []);

    const loadCatalogs = async () => {
        try {
            setLoading(true);
            const data = await api.getCatalogs();
            setItems(data);
        } catch (err) {
            console.error(err);
            alert("Ошибка загрузки товаров. Проверьте запущен ли backend-сервер.");
        } finally {
            setLoading(false);
        }
    };

    const openCreate = () => {
        setModalMode("create");
        setEditingItem(null);
        setModalOpen(true);
    };

    const openEdit = (item) => {
        setModalMode("edit");
        setEditingItem(item);
        setModalOpen(true);
    };

    const closeModal = () => {
        setModalOpen(false);
        setEditingItem(null);
    };

    const handleDelete = async (id) => {
        const ok = window.confirm("Вы точно хотите удалить этот товар?");
        if (!ok) return;

        try {
            await api.deleteCatalog(id);
            setItems((prev) => prev.filter((u) => u.id !== id));
        } catch (err) {
            console.error(err);
            alert("Ошибка удаления товара");
        }
    };

    const handleSubmitModal = async (payload) => {
        try {
            if (modalMode === "create") {
                const newItem = await api.createCatalog(payload);
                setItems((prev) => [...prev, newItem]);
            } else {
                const updatedItem = await api.updateCatalog(payload.id, payload);
                setItems((prev) =>
                    prev.map((u) => (u.id === payload.id ? updatedItem : u))
                );
            }
            closeModal();
        } catch (err) {
            console.error(err);
            alert("Ошибка сохранения товара");
        }
    };

    return (
        <div className="page">
            <header className="header">
                <div className="header__inner">
                    <div className="brand">
                        <div className="brand__icon">
                            <Store size={22} color="white" />
                        </div>
                        <span className="brand__text">StoreManager</span>
                    </div>
                </div>
            </header>

            <main className="main">
                <div className="container">
                    <div className="toolbar">
                        <div className="toolbar__left">
                            <h1 className="title">Каталог товаров</h1>
                            <div className="badge">{items.length} товаров</div>
                        </div>

                        <div className="toolbar__actions">
                            <button className="btn btn--icon btn--ghost" onClick={loadCatalogs} title="Обновить">
                                <RefreshCw size={18} className={loading ? "spin" : ""} />
                            </button>
                            <button className="btn btn--primary" onClick={openCreate}>
                                <Plus size={18} />
                                Добавить товар
                            </button>
                        </div>
                    </div>

                    {loading ? (
                        <div className="loadingState">
                            <div className="spinner"></div>
                            <p>Загрузка каталога...</p>
                        </div>
                    ) : (
                        <CatalogsList
                            items={items}
                            onEdit={openEdit}
                            onDelete={handleDelete}
                        />
                    )}
                </div>
            </main>

            <footer className="footer">
                <div className="footer__inner">
                    © {new Date().getFullYear()} StoreManager App. Frontend + Backend Practice.
                </div>
            </footer>

            <CatalogModal
                open={modalOpen}
                mode={modalMode}
                initialItem={editingItem}
                onClose={closeModal}
                onSubmit={handleSubmitModal}
            />
        </div>
    );
}
