import Home from '@/pages/Home';
import ContractReview from '@/pages/ContractReview';
import React, { useState } from 'react';
import {
    AppstoreOutlined, MailOutlined,
} from '@ant-design/icons';

const routes = [
    {
        key: '/',
        path: '/',
        component: Home,
        label: '首页',
    },
    {
        key: 'other-page',
        label: 'AI大成',
        // icon: 'MailOutlined',
        children: [
            {
                key: '/ContractReview',
                label: '合同审查',
                component: ContractReview,
                path: '/ContractReview',
            },
        ],
    },
      {
        key: '/1',
        path: '/',
        // component: Home,
        label: '任务记录',
    },  {
        key: '/2',
        path: '/',
        // component: Home,
        label: '工具市场',
    },  {
        key: '/3',
        path: '/',
        // component: Home,
        label: '设置中心',
    },
  ]

export default routes;