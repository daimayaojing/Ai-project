import React, { useState } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import './App.css';

import { Layout, Menu, Button } from 'antd';
import routes from './routes.ts'
import {
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from '@ant-design/icons';

const { Header, Sider, Content } = Layout;

function MianPages() {
  const [collapsed, setCollapsed] = useState(false);
  const history = useNavigate();

  const toggle = () => {
    setCollapsed(!collapsed)
  };

  // const items = [
  //   {
  //     key: 'sub1',
  //     label: 'Navigation One',
  //     icon: <MailOutlined />,
  //     children: [
  //       {
  //         key: '1',
  //         label: 'Option 1',
  //         component: Home,
  //         path: '/',
  //       },
  //       {
  //         key: '2',
  //         label: 'Option 2',
  //         component: About,
  //         path: '/about',
  //       },
  //     ],
  //   },
  //   {
  //     key: 'sub2',
  //     path: '/',
  //     component: Home,
  //     title: '主页',
  //     icon: <AppstoreOutlined />,
  //   },
  //   {
  //     key: 'sub3',
  //     path: '/about',
  //     component: About,
  //     title: '关于',
  //     icon: <AppstoreOutlined />,
  //   }]
  const pageClick = (route) => {
    console.log(route);
    history(route.key);
  }

  return (
    <Layout>
      <Sider trigger={null} collapsible collapsed={collapsed}>
        <div className="logo" />
        <Menu
          onClick={pageClick}
          style={{ width: 256 }}
          defaultSelectedKeys={['/']}
          defaultOpenKeys={['/']}
          mode="inline"
          items={routes}
        />
        <Button
          type="text"
          icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          onClick={toggle}
          style={{
            fontSize: '20px',
            width: 64,
            height: 64,
          }}
        />
      </Sider>
      <Layout>
        <Content>
          <Routes>
            {routes.map((item) => {
              if (item.children) {
                return (
                  <>
                    {item.children.map((child) => (
                      <Route key={child.path} path={child.path} Component={child.component} />
                    ))}
                  </>
                )
              }
              return (
                <>
                  <Route key={item.path} path={item.path} Component={item.component} />
                </>
              )
            })}
          </Routes>

        </Content>
      </Layout>
    </Layout>
  );

}

export default MianPages;

