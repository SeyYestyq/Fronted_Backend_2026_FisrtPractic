import React from "react";
import CatalogItem from "./CatalogItem";
import { PackageOpen } from "lucide-react";
import "./components.scss";

export default function CatalogsList({ items, onEdit, onDelete }) {
    if (!items.length) {
        return (
            <div className="emptyState">
                <PackageOpen size={48} className="emptyState__icon" />
                <p>База товаров пуста</p>
                <span className="emptyState__sub">Создайте первый товар, чтобы он появился здесь</span>
            </div>
        );
    }

    return (
        <div className="catalogsList">
            {items.map((item) => (
                <CatalogItem
                    key={item.id}
                    item={item}
                    onEdit={onEdit}
                    onDelete={onDelete}
                />
            ))}
        </div>
    );
}
