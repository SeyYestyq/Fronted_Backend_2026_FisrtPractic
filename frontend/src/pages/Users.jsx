import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { usersService } from '../api/usersService';
import { Link } from 'react-router-dom';

export default function Users() {
    const { user, logout } = useAuth();
    const [usersList, setUsersList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const data = await usersService.getAll();
            setUsersList(data);
            setError('');
        } catch (err) {
            setError('Не удалось загрузить пользователей');
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleDelete = async (id) => {
        if (!window.confirm('Вы уверены, что хотите заблокировать (удалить) этого пользователя?')) return;
        try {
            await usersService.delete(id);
            setUsersList(usersList.filter(u => u.id !== id));
        } catch (err) {
            alert('Ошибка при блокировке пользователя');
            console.error(err);
        }
    };

    const handleRoleChange = async (id, currentRole) => {
        const newRole = prompt(`Введите новую роль для пользователя (admin, seller, user)`, currentRole);
        if (!newRole || newRole === currentRole) return;
        try {
            const updatedUser = await usersService.update(id, { role: newRole });
            setUsersList(usersList.map(u => u.id === id ? updatedUser : u));
        } catch (err) {
            alert('Ошибка при изменении роли. Убедитесь, что у вас есть права.');
            console.error(err);
        }
    };

    return (
        <div className="container">
            <header className="header">
                <div>
                    <h1>Управление пользователями</h1>
                    <p>Привет, {user?.first_name} {user?.last_name} ({user?.email}) - <b>{user?.role}</b></p>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                    <Link to="/" className="btn-primary" style={{ borderRadius: '10px', display: 'flex', alignItems: 'center' }}>Товары</Link>
                    <button onClick={logout} className="btn-danger">Выйти</button>
                </div>
            </header >

            <main>
                {error && <div className="error-message">{error}</div>}

                {loading ? (
                    <div className="loading">Загрузка пользователей...</div>
                ) : (
                    <div className="table-container">
                        <table className="products-table">
                            <thead>
                                <tr>
                                    <th>ID</th>
                                    <th>Имя</th>
                                    <th>Email</th>
                                    <th>Роль</th>
                                    <th>Действия</th>
                                </tr>
                            </thead>
                            <tbody>
                                {usersList.length === 0 ? (
                                    <tr>
                                        <td colSpan="5" className="text-center">Пользователей нет</td>
                                    </tr>
                                ) : (
                                    usersList.map(u => (
                                        <tr key={u.id}>
                                            <td>{u.id}</td>
                                            <td>{u.first_name} {u.last_name}</td>
                                            <td>{u.email}</td>
                                            <td><span className="badge">{u.role}</span></td>
                                            <td className="actions">
                                                {u.id !== user.id && (
                                                    <>
                                                        <button onClick={() => handleRoleChange(u.id, u.role)} className="btn-icon">роль</button>
                                                        <button onClick={() => handleDelete(u.id)} className="btn-icon">блокировать</button>
                                                    </>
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
        </div >
    );
}
