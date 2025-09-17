import { useEffect, useState } from 'react';
import { Input, Button, Tabs, List, Space, Card, Checkbox, Modal, message } from 'antd';
import { DeleteOutlined, EditOutlined } from '@ant-design/icons';
import axios from 'axios';

interface Task {
  id: number;
  title: string;
  completed: boolean;
}

export default function Todolist() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState('');
  const [filter, setFilter] = useState<'all' | 'completed' | 'active'>('all');

  const [messageApi, contextHolder] = message.useMessage();

  // modal edit
  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [editingTitle, setEditingTitle] = useState('');

  // modal delete
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [deletingTask, setDeletingTask] = useState<Task | null>(null);

  const fetchTasks = async () => {
    const { data } = await axios.get<Task[]>('http://localhost:8000/tasks');
    setTasks(data);
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleAdd = async () => {
    if (!newTask.trim()) {
      messageApi.warning('Tên công việc không được để trống!');
      return;
    }
    await axios.post('http://localhost:8000/tasks', { title: newTask, completed: false });
    setNewTask('');
    messageApi.success('Thêm công việc thành công!');
    fetchTasks();
  };

  const handleToggle = async (task: Task) => {
    await axios.put(`http://localhost:8000/tasks/${task.id}`, { ...task, completed: !task.completed });
    fetchTasks();
  };

  const openEditModal = (task: Task) => {
    setEditingTask(task);
    setEditingTitle(task.title);
    setIsEditModalVisible(true);
  };

  const handleEditOk = async () => {
    if (editingTask && editingTitle.trim() !== '') {
      await axios.put(`http://localhost:8000/tasks/${editingTask.id}`, {
        ...editingTask,
        title: editingTitle
      });
      messageApi.success('Sửa công việc thành công!');
      fetchTasks();
      setIsEditModalVisible(false);
    } else {
      messageApi.warning('Tên công việc không được để trống!');
    }
  };

  const openDeleteModal = (task: Task) => {
    setDeletingTask(task);
    setIsDeleteModalVisible(true);
  };

  const handleDeleteOk = async () => {
    if (deletingTask) {
      await axios.delete(`http://localhost:8000/tasks/${deletingTask.id}`);
      messageApi.success('Xóa công việc thành công!');
      fetchTasks();
      setIsDeleteModalVisible(false);
    }
  };

  const handleDeleteCompleted = async () => {
    const completedTasks = tasks.filter(t => t.completed);
    await Promise.all(completedTasks.map(t => axios.delete(`http://localhost:8000/tasks/${t.id}`)));
    messageApi.info('Đã xóa tất cả công việc hoàn thành!');
    fetchTasks();
  };

  const handleDeleteAll = async () => {
    await Promise.all(tasks.map(t => axios.delete(`http://localhost:8000/tasks/${t.id}`)));
    messageApi.success('Đã xóa tất cả công việc!');
    fetchTasks();
  };

  const filteredTasks = tasks.filter(t => (filter === 'all' ? true : filter === 'completed' ? t.completed : !t.completed));

  return (
    <Card style={{ maxWidth: 500, margin: '40px auto', borderRadius: 10, boxShadow: '0 2px 8px #f0f1f2' }}>
      {contextHolder}
      <h1 style={{ textAlign: 'center', marginBottom: 20 }}>Quản lý công việc</h1>
      <Space.Compact style={{ width: '100%', marginBottom: 20 }}>
        <Input value={newTask} onChange={e => setNewTask(e.target.value)} placeholder="Nhập tên công việc" />
        <Button type="primary" onClick={handleAdd}>
          Thêm công việc
        </Button>
      </Space.Compact>
      <Tabs
        activeKey={filter}
        onChange={key => setFilter(key as 'all' | 'completed' | 'active')}
        centered
        items={[
          { key: 'all', label: 'Tất cả' },
          { key: 'completed', label: 'Hoàn thành' },
          { key: 'active', label: 'Đang thực hiện' }
        ]}
      />
      <List
        dataSource={filteredTasks}
        renderItem={task => (
          <Space
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              width: '100%',
              padding: '8px 0',
              borderBottom: '1px solid #f0f0f0'
            }}
          >
            <Checkbox checked={task.completed} onChange={() => handleToggle(task)} style={{ textDecoration: task.completed ? 'line-through' : 'none' }}>
              {task.title}
            </Checkbox>
            <Space>
              <Button type="text" icon={<EditOutlined />} onClick={() => openEditModal(task)} />
              <Button type="text" danger icon={<DeleteOutlined />} onClick={() => openDeleteModal(task)} />
            </Space>
          </Space>
        )}
      />
      <Space style={{ marginTop: 20, display: 'flex', justifyContent: 'center', gap: '100px' }}>
        <Button type="primary" danger onClick={handleDeleteCompleted}>
          Xóa công việc hoàn thành
        </Button>
        <Button type="primary" danger onClick={handleDeleteAll}>
          Xóa tất cả công việc
        </Button>
      </Space>

      <Modal title="Sửa công việc" open={isEditModalVisible} onOk={handleEditOk} onCancel={() => setIsEditModalVisible(false)} okText="Lưu" cancelText="Hủy">
        <Input value={editingTitle} onChange={e => setEditingTitle(e.target.value)} placeholder="Nhập tên công việc" />
      </Modal>

      <Modal title="Xác nhận xóa" open={isDeleteModalVisible} onOk={handleDeleteOk} onCancel={() => setIsDeleteModalVisible(false)} okText="Xóa" cancelText="Hủy">
        {deletingTask && <p>Bạn có chắc muốn xóa công việc "{deletingTask.title}"?</p>}
      </Modal>
    </Card>
  );
}
