/** 利润迁移桑基图（完整产业链4层） + 堵点分布饼图 */
(function() {
  var style = getComputedStyle(document.documentElement);
  var accent  = style.getPropertyValue('--accent').trim();
  var accent2 = style.getPropertyValue('--accent2').trim();
  var success = style.getPropertyValue('--success').trim();
  var warn    = style.getPropertyValue('--warn').trim();
  var ink     = style.getPropertyValue('--ink').trim();
  var muted   = style.getPropertyValue('--muted').trim();
  var bg2     = style.getPropertyValue('--bg2').trim();

  /* ================================================================
   *  层级说明
   *  L1 原材料  ->  L2 中间环节  ->  L3 终端子系统  ->  L4 利润归属
   * ================================================================ */

  // ---- 节点 ----
  // L1 原材料（灰色系）
  var L1 = [
    { name: '硅片',               itemStyle: { color: '#4a5568' } },
    { name: '光刻胶',             itemStyle: { color: '#4a5568' } },
    { name: '特种气体',           itemStyle: { color: '#4a5568' } },
    { name: '靶材',               itemStyle: { color: '#4a5568' } },
    { name: 'CMP材料',            itemStyle: { color: '#4a5568' } },
    { name: 'ABF树脂/玻纤布',     itemStyle: { color: '#4a5568' } },
    { name: '铜箔/树脂',          itemStyle: { color: '#4a5568' } },
    { name: 'InP/硅光材料',       itemStyle: { color: '#4a5568' } },
    { name: '铜/铝/导热材料',     itemStyle: { color: '#4a5568' } },
    { name: '钛酸钡粉体',         itemStyle: { color: '#4a5568' } },
    { name: 'EMC塑封料',          itemStyle: { color: '#4a5568' } },
    { name: '陶瓷粉体',           itemStyle: { color: '#4a5568' } }
  ];
  // L2 中间环节（蓝黄系）
  var L2 = [
    { name: '晶圆制造',           itemStyle: { color: accent  } },
    { name: '先进封装(CoWoS)',    itemStyle: { color: accent2 } },
    { name: 'HBM堆叠',            itemStyle: { color: accent2 } },
    { name: 'IC基板(ABF载板)',     itemStyle: { color: '#e07050' } },
    { name: 'CCL覆铜板',          itemStyle: { color: warn    } },
    { name: '光芯片/光器件',      itemStyle: { color: '#6fa8dc' } },
    { name: 'DSP电芯片',          itemStyle: { color: accent2 } },
    { name: '冷板/CDU',           itemStyle: { color: '#7eb8a0' } },
    { name: 'PCB制造(HDI)',       itemStyle: { color: warn    } },
    { name: 'MLCC电容',           itemStyle: { color: '#c080d0' } },
    { name: '陶瓷基板',           itemStyle: { color: '#e07050' } }
  ];
  // L3 终端子系统（分红系）
  var L3 = [
    { name: 'GPU/ASIC芯片',       itemStyle: { color: accent2 } },
    { name: '光模块(800G/1.6T)',  itemStyle: { color: accent  } },
    { name: '液冷散热系统',       itemStyle: { color: '#7eb8a0' } },
    { name: 'PCB/结构系统',       itemStyle: { color: warn    } },
    { name: '内存(DRAM/NAND)',    itemStyle: { color: '#c080d0' } },
    { name: '互联(网卡/线缆)',    itemStyle: { color: '#6fa8dc' } },
    { name: '供电系统',           itemStyle: { color: '#d4a017' } }
  ];
  // L4 利润池
  var L4 = [
    { name: 'NVIDIA/台积电',      itemStyle: { color: accent2 } },
    { name: 'SK海力士/三星',      itemStyle: { color: accent2 } },
    { name: '国产光模块',          itemStyle: { color: accent  } },
    { name: '国产PCB/CCL',        itemStyle: { color: warn    } },
    { name: '国产散热',            itemStyle: { color: '#7eb8a0' } },
    { name: '国产MLCC',           itemStyle: { color: '#c080d0' } },
    { name: '其他利润',            itemStyle: { color: muted   } }
  ];

  var nodes = L1.concat(L2).concat(L3).concat(L4);

  // ---- 连线 ----
  // value 代表利润占比权重（越大利润越多）
  var links = [
    // L1 -> L2  原材料流入中间环节
    { source: '硅片',              target: '晶圆制造',           value: 22 },
    { source: '光刻胶',            target: '晶圆制造',            value: 15 },
    { source: '特种气体',          target: '晶圆制造',            value: 12 },
    { source: '靶材',              target: '晶圆制造',            value: 8  },
    { source: 'CMP材料',           target: '晶圆制造',            value: 6  },
    { source: '硅片',              target: 'HBM堆叠',            value: 12 },
    { source: '光刻胶',            target: '先进封装(CoWoS)',     value: 5  },
    { source: 'EMC塑封料',         target: '先进封装(CoWoS)',     value: 8  },
    { source: '陶瓷粉体',          target: '陶瓷基板',            value: 4  },
    { source: 'ABF树脂/玻纤布',    target: 'IC基板(ABF载板)',     value: 8  },
    { source: '铜箔/树脂',         target: 'IC基板(ABF载板)',     value: 4  },
    { source: '铜箔/树脂',         target: 'CCL覆铜板',          value: 6  },
    { source: 'ABF树脂/玻纤布',    target: 'CCL覆铜板',          value: 4  },
    { source: 'InP/硅光材料',      target: '光芯片/光器件',      value: 7  },
    { source: '铜箔/树脂',         target: 'PCB制造(HDI)',       value: 6  },
    { source: 'ABF树脂/玻纤布',    target: 'PCB制造(HDI)',       value: 3  },
    { source: '铜/铝/导热材料',    target: '冷板/CDU',            value: 5  },
    { source: 'InP/硅光材料',      target: 'DSP电芯片',           value: 3  },
    { source: '钛酸钡粉体',        target: 'MLCC电容',            value: 5  },

    // L2 -> L3  中间环节汇入终端子系统
    { source: '晶圆制造',          target: 'GPU/ASIC芯片',       value: 25 },
    { source: '先进封装(CoWoS)',   target: 'GPU/ASIC芯片',       value: 18 },
    { source: 'HBM堆叠',           target: '内存(DRAM/NAND)',    value: 14 },
    { source: '晶圆制造',          target: '内存(DRAM/NAND)',    value: 6  },
    { source: '光芯片/光器件',     target: '光模块(800G/1.6T)',  value: 8  },
    { source: 'DSP电芯片',         target: '光模块(800G/1.6T)',  value: 6  },
    { source: 'PCB制造(HDI)',      target: 'PCB/结构系统',       value: 6  },
    { source: 'CCL覆铜板',         target: 'PCB/结构系统',       value: 5  },
    { source: 'IC基板(ABF载板)',   target: 'GPU/ASIC芯片',       value: 6  },
    { source: 'IC基板(ABF载板)',   target: '互联(网卡/线缆)',   value: 3  },
    { source: '冷板/CDU',          target: '液冷散热系统',       value: 5  },
    { source: 'MLCC电容',          target: '供电系统',           value: 4  },
    { source: '陶瓷基板',          target: 'GPU/ASIC芯片',       value: 2  },

    // L3 -> L4  终端子系统分配到利润池
    { source: 'GPU/ASIC芯片',      target: 'NVIDIA/台积电',   value: 30 },
    { source: '内存(DRAM/NAND)',   target: 'SK海力士/三星',   value: 18 },
    { source: '光模块(800G/1.6T)', target: '国产光模块',     value: 10 },
    { source: 'PCB/结构系统',      target: '国产PCB/CCL',     value: 6  },
    { source: '液冷散热系统',      target: '国产散热',        value: 4  },
    { source: '供电系统',          target: '国产MLCC',        value: 3  },
    { source: 'GPU/ASIC芯片',      target: '其他利润',        value: 10 },
    { source: '互联(网卡/线缆)',    target: '其他利润',        value: 4  },
    { source: '内存(DRAM/NAND)',   target: '其他利润',        value: 4  }
  ];

  // ====== 利润迁移桑基图 ======
  var sankeyChart = echarts.init(document.getElementById('sankey-chart'), null, { renderer: 'svg' });
  sankeyChart.setOption({
    tooltip: {
      trigger: 'item',
      triggerOn: 'mousemove',
      appendToBody: true,
      formatter: function(p) {
        if (p.dataType === 'edge') {
          return '<b>' + p.data.source + '</b> -> <b>' + p.data.target + '</b><br/>利润权重: ' + p.data.value;
        }
        return '<b>' + p.name + '</b>';
      }
    },
    series: [{
      type: 'sankey',
      layoutIterations: 32,
      layout: 'none',
      emphasis: { focus: 'adjacency' },
      nodeAlign: 'justify',
      nodeGap: 12,
      nodeWidth: 18,
      data: nodes,
      links: links,
      lineStyle: { color: 'source', curveness: 0.5, opacity: 0.35 },
      label: {
        color: ink,
        fontSize: 11,
        fontFamily: '"Segoe UI", "Noto Sans SC", sans-serif',
        formatter: function(p) {
          // 超长名称截断
          if (p.name.length > 10) return p.name.substring(0, 10) + '...';
          return p.name;
        }
      },
      levels: [
        { depth: 0, label: { position: 'left' },  itemStyle: { borderColor: bg2 } },
        { depth: 1, label: { position: 'right' }, itemStyle: { borderColor: bg2 } },
        { depth: 2, label: { position: 'left' },  itemStyle: { borderColor: bg2 } },
        { depth: 3, label: { position: 'right' }, itemStyle: { borderColor: bg2 } }
      ]
    }]
  });
  window.addEventListener('resize', function() { sankeyChart.resize(); });

  // ====== 堵点分布饼图 ======
  var pieChart = echarts.init(document.getElementById('bottleneck-pie'), null, { renderer: 'svg' });
  pieChart.setOption({
    tooltip: { trigger: 'item', appendToBody: true },
    legend: { top: '5%', left: 'center', textStyle: { color: muted, fontSize: 11 } },
    series: [{
      name: '堵点分布',
      type: 'pie',
      radius: ['40%', '70%'],
      avoidLabelOverlap: false,
      itemStyle: { borderRadius: 6, borderColor: bg2, borderWidth: 2 },
      label: { show: false },
      emphasis: { label: { show: true, fontSize: 14, fontWeight: 'bold', color: ink } },
      data: [
        { value: 10, name: '+++++ 最高堵点', itemStyle: { color: accent2 } },
        { value: 8,  name: '++++ 高堵点',   itemStyle: { color: warn    } },
        { value: 14, name: '+++ 中堵点',   itemStyle: { color: '#d4a017' } },
        { value: 10, name: '++ 低堵点',   itemStyle: { color: muted   } },
        { value: 8,  name: '+ 极低堵点', itemStyle: { color: success } }
      ]
    }]
  });
  window.addEventListener('resize', function() { pieChart.resize(); });
})();
