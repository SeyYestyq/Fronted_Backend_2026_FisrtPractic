import React from "react";
import { Edit, Trash2, Package } from "lucide-react";
import "./components.scss";

export default function CatalogItem({ item, onEdit, onDelete }) {
    return (
        <div className="catalogItem">
            <div className="catalogItem__header">
                <div className="catalogItem__category">{item.category}</div>
                <div className="catalogItem__price">{item.price} ₽</div>
            </div>

            <div className="catalogItem__body">
                <h3 className="catalogItem__title">{item.title}</h3>
                <p className="catalogItem__description">{item.description}</p>
                <div className="catalogItem__stock">
                    <Package size={14} />
                    <span>В наличии: {item.stock} шт.</span>
                </div>
            </div>

            <div className="catalogItem__footer">
                <button
                    className="btn btn--icon btn--ghost"
                    onClick={() => onEdit(item)}
                    title="Редактировать"
                >
                    <Edit size={16} />
                </button>
                <button
                    className="btn btn--icon btn--danger-ghost"
                    onClick={() => onDelete(item.id)}
                    title="Удалить"
                >
                    <Trash2 size={16} />
                </button>
            </div>
        </div>
    );
}
