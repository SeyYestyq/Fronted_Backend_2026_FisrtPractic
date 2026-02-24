import React, { useEffect, useState } from "react";
import { X } from "lucide-react";
import "./components.scss";

export default function CatalogModal({ open, mode, initialItem, onClose, onSubmit }) {
    const [formData, setFormData] = useState({
        title: "",
        category: "",
        description: "",
        price: "",
        stock: ""
    });

    useEffect(() => {
        if (!open) return;
        setFormData({
            title: initialItem?.title ?? "",
            category: initialItem?.category ?? "",
            description: initialItem?.description ?? "",
            price: initialItem?.price != null ? String(initialItem.price) : "",
            stock: initialItem?.stock != null ? String(initialItem.stock) : ""
        });
    }, [open, initialItem]);

    if (!open) return null;

    const title = mode === "edit" ? "Редактирование товара" : "Новый товар";

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        const trimmedTitle = formData.title.trim();
        const trimmedCategory = formData.category.trim();
        const parsedPrice = Number(formData.price);
        const parsedStock = Number(formData.stock);

        if (!trimmedTitle || !trimmedCategory) {
            alert("Пожалуйста, заполните название и категорию");
            return;
        }

        if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
            alert("Введите корректную цену (положительное число)");
            return;
        }

        if (!Number.isFinite(parsedStock) || parsedStock < 0) {
            alert("Введите корректное количество на складе (положительное число)");
            return;
        }

        onSubmit({
            id: initialItem?.id,
            title: trimmedTitle,
            category: trimmedCategory,
            description: formData.description.trim(),
            price: parsedPrice,
            stock: parsedStock,
        });
    };

    return (
        <div className="modalBackdrop" onMouseDown={onClose}>
            <div className="modal" onMouseDown={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
                <div className="modal__header">
                    <h2 className="modal__title">{title}</h2>
                    <button className="btn--icon modal__closeBtn" onClick={onClose} aria-label="Закрыть">
                        <X size={20} />
                    </button>
                </div>

                <form className="modal__form" onSubmit={handleSubmit}>
                    <div className="formGroup">
                        <label className="formLabel">Название товара</label>
                        <input
                            className="formInput"
                            name="title"
                            value={formData.title}
                            onChange={handleChange}
                            placeholder="Например, Шоколадка 'Алёнка'"
                            autoFocus
                        />
                    </div>

                    <div className="formRow">
                        <div className="formGroup">
                            <label className="formLabel">Категория</label>
                            <input
                                className="formInput"
                                name="category"
                                value={formData.category}
                                onChange={handleChange}
                                placeholder="Например, Еда"
                            />
                        </div>

                        <div className="formGroup">
                            <label className="formLabel">Цена (₽)</label>
                            <input
                                className="formInput"
                                name="price"
                                value={formData.price}
                                onChange={handleChange}
                                placeholder="0"
                                inputMode="decimal"
                            />
                        </div>

                        <div className="formGroup">
                            <label className="formLabel">Остаток</label>
                            <input
                                className="formInput"
                                name="stock"
                                value={formData.stock}
                                onChange={handleChange}
                                placeholder="0"
                                inputMode="numeric"
                            />
                        </div>
                    </div>

                    <div className="formGroup">
                        <label className="formLabel">Описание</label>
                        <textarea
                            className="formInput formTextarea"
                            name="description"
                            value={formData.description}
                            onChange={handleChange}
                            placeholder="Подробное описание товара..."
                            rows={3}
                        />
                    </div>

                    <div className="modal__footer">
                        <button type="button" className="btn btn--ghost" onClick={onClose}>
                            Отмена
                        </button>
                        <button type="submit" className="btn btn--primary">
                            {mode === "edit" ? "Сохранить изменения" : "Добавить товар"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
