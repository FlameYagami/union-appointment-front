<template>
  <div class="app-container stats-root">
    <div class="stats-header">
      <h2 class="stats-title">活动预约数据统计</h2>
      <el-form :inline="true" class="stats-filter">
        <el-form-item label="统计区间">
          <el-date-picker
            v-model="dateRange"
            :clearable="false"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            class="stats-date-picker"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="Search" @click="loadStats">查询</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="overview-cards">
      <div class="overview-card card-blue">
        <div class="card-icon">
          <el-icon :size="28"><Calendar /></el-icon>
        </div>
        <div class="card-body">
          <div class="card-label">总预约量</div>
          <div class="card-value">{{ stats.totalAppointments ?? 0 }}</div>
        </div>
        <div class="card-accent"></div>
      </div>
      <div class="overview-card card-green">
        <div class="card-icon">
          <el-icon :size="28"><UserFilled /></el-icon>
        </div>
        <div class="card-body">
          <div class="card-label">总参与人次</div>
          <div class="card-value">{{ stats.totalPersons ?? 0 }}</div>
        </div>
        <div class="card-accent"></div>
      </div>
      <div class="overview-card card-orange">
        <div class="card-icon">
          <el-icon :size="28"><CircleCheckFilled /></el-icon>
        </div>
        <div class="card-body">
          <div class="card-label">通过率</div>
          <div class="card-value">{{ stats.approvalRate || '0%' }}</div>
        </div>
        <div class="card-accent"></div>
      </div>
      <div class="overview-card card-red">
        <div class="card-icon">
          <el-icon :size="28"><WarningFilled /></el-icon>
        </div>
        <div class="card-body">
          <div class="card-label">违约率</div>
          <div class="card-value">{{ stats.violationRate || '0%' }}</div>
        </div>
        <div class="card-accent"></div>
      </div>
    </div>

    <div class="chart-grid">
      <div class="chart-panel">
        <div class="panel-header">
          <span class="panel-title">各场地预约量</span>
        </div>
        <div class="panel-body">
          <div ref="venueChartRef" class="chart-box"></div>
        </div>
      </div>
      <div class="chart-panel">
        <div class="panel-header">
          <span class="panel-title">预约状态分布</span>
        </div>
        <div class="panel-body">
          <div ref="statusChartRef" class="chart-box"></div>
        </div>
      </div>
      <div class="chart-panel chart-panel-full">
        <div class="panel-header">
          <span class="panel-title">月度预约趋势</span>
        </div>
        <div class="panel-body">
          <div ref="monthChartRef" class="chart-box-lg"></div>
        </div>
      </div>
      <div class="chart-panel">
        <div class="panel-header">
          <span class="panel-title">部门参与排行</span>
        </div>
        <div class="panel-body">
          <div ref="deptChartRef" class="chart-box"></div>
        </div>
      </div>
      <div class="chart-panel">
        <div class="panel-header">
          <span class="panel-title">各时段预约分布</span>
        </div>
        <div class="panel-body">
          <div ref="timeSlotChartRef" class="chart-box"></div>
        </div>
      </div>
    </div>

    <div class="chart-panel table-panel">
      <div class="panel-header">
        <span class="panel-title">场地使用率明细</span>
      </div>
      <div class="panel-body">
        <el-table :data="stats.venueStats || []" border stripe class="stats-table">
          <el-table-column prop="venueName" label="场地名称" min-width="140" />
          <el-table-column prop="venueType" label="场地类型" width="100" />
          <el-table-column prop="maxCapacity" label="最大容量" width="100" />
          <el-table-column prop="appointmentCount" label="预约次数" width="100" sortable />
          <el-table-column prop="personCount" label="参与人次" width="100" sortable />
          <el-table-column prop="usageRate" label="使用率" width="180">
            <template #default="{ row }">
              <div class="usage-cell">
                <el-progress :percentage="parseUsageRate(row.usageRate)" :color="usageRateColor" :stroke-width="8" />
                <span class="usage-text">{{ row.usageRate }}%</span>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>
  </div>
</template>

<script setup>
import { Calendar, UserFilled, CircleCheckFilled, WarningFilled } from '@element-plus/icons-vue';
import * as echarts from 'echarts';

import { getActivityStats } from '@/api/activity/stats.js';

const dateRange = ref([]);
const stats = ref({});
let venueChart, statusChart, monthChart, deptChart, timeSlotChart;
const venueChartRef = ref(null);
const statusChartRef = ref(null);
const monthChartRef = ref(null);
const deptChartRef = ref(null);
const timeSlotChartRef = ref(null);

function parseUsageRate(rate) {
  if (!rate) return 0;
  return parseFloat(rate) || 0;
}

function usageRateColor(percentage) {
  if (percentage >= 80) return '#F56C6C';
  if (percentage >= 50) return '#E6A23C';
  return '#67C23A';
}

function setupCharts() {
  venueChart = echarts.init(venueChartRef.value);
  statusChart = echarts.init(statusChartRef.value);
  monthChart = echarts.init(monthChartRef.value);
  deptChart = echarts.init(deptChartRef.value);
  timeSlotChart = echarts.init(timeSlotChartRef.value);
  window.addEventListener('resize', handleResize);
}

function handleResize() {
  venueChart?.resize();
  statusChart?.resize();
  monthChart?.resize();
  deptChart?.resize();
  timeSlotChart?.resize();
}

function updateCharts() {
  const s = stats.value;
  if (!s) return;

  const venues = s.venueStats || [];
  if (venueChart && !venueChart.isDisposed()) {
    venueChart.setOption({
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      grid: { left: '3%', right: '10%', bottom: '3%', containLabel: true },
      xAxis: { type: 'value' },
      yAxis: {
        type: 'category',
        data: venues.map(function (v) {
          return v.venueName;
        }),
        inverse: true
      },
      series: [
        {
          name: '预约量',
          type: 'bar',
          data: venues.map(function (v) {
            return v.appointmentCount;
          }),
          itemStyle: {
            borderRadius: [0, 6, 6, 0],
            color: new echarts.graphic.LinearGradient(0, 0, 1, 0, [
              { offset: 0, color: '#409EFF' },
              { offset: 1, color: '#79bbff' }
            ])
          },
          label: { show: true, position: 'right', color: '#606266' }
        }
      ]
    });
  }

  const statuses = s.statusStats || [];
  if (statusChart && !statusChart.isDisposed()) {
    statusChart.setOption({
      tooltip: { trigger: 'item' },
      legend: { bottom: '0%', itemWidth: 10, itemHeight: 10 },
      series: [
        {
          name: '预约状态',
          type: 'pie',
          radius: ['45%', '72%'],
          center: ['50%', '45%'],
          avoidLabelOverlap: false,
          itemStyle: { borderRadius: 4, borderColor: '#fff', borderWidth: 2 },
          label: { show: false },
          emphasis: { label: { show: true, fontSize: 16, fontWeight: 'bold' } },
          data: statuses.map(function (s) {
            return { name: s.statusName, value: s.count };
          }),
          color: ['#409EFF', '#67C23A', '#F56C6C', '#909399', '#E6A23C', '#B37FEB']
        }
      ]
    });
  }

  const months = s.monthStats || [];
  if (monthChart && !monthChart.isDisposed()) {
    monthChart.setOption({
      tooltip: { trigger: 'axis' },
      legend: { data: ['预约量', '通过量', '取消量'], itemWidth: 10, itemHeight: 10 },
      grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
      xAxis: {
        type: 'category',
        data: months.map(function (m) {
          return m.month;
        }),
        boundaryGap: false
      },
      yAxis: { type: 'value' },
      series: [
        {
          name: '预约量',
          type: 'bar',
          barMaxWidth: 30,
          data: months.map(function (m) {
            return m.count;
          }),
          itemStyle: { borderRadius: [6, 6, 0, 0], color: '#409EFF' }
        },
        {
          name: '通过量',
          type: 'line',
          smooth: true,
          data: months.map(function (m) {
            return m.approvedCount;
          }),
          itemStyle: { color: '#67C23A' },
          symbolSize: 6
        },
        {
          name: '取消量',
          type: 'line',
          smooth: true,
          data: months.map(function (m) {
            return m.cancelledCount;
          }),
          itemStyle: { color: '#F56C6C' },
          symbolSize: 6
        }
      ]
    });
  }

  const depts = s.deptStats || [];
  if (deptChart && !deptChart.isDisposed()) {
    const deptLabels = depts.map(function (d, i) {
      return d.deptName || '部门 ' + (i + 1);
    });
    deptChart.setOption({
      tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' } },
      grid: { left: '3%', right: '10%', bottom: '3%', containLabel: true },
      xAxis: { type: 'value' },
      yAxis: { type: 'category', data: deptLabels, inverse: true },
      series: [
        {
          name: '参与人次',
          type: 'bar',
          data: depts.map(function (d) {
            return d.personCount;
          }),
          itemStyle: { borderRadius: [0, 6, 6, 0], color: '#67C23A' },
          label: { show: true, position: 'right', color: '#606266' }
        }
      ]
    });
  }

  const slots = s.timeSlotStats || [];
  if (timeSlotChart && !timeSlotChart.isDisposed()) {
    timeSlotChart.setOption({
      tooltip: { trigger: 'item' },
      legend: { bottom: '0%', itemWidth: 10, itemHeight: 10 },
      series: [
        {
          name: '时段分布',
          type: 'pie',
          radius: ['45%', '72%'],
          center: ['50%', '45%'],
          itemStyle: { borderRadius: 4, borderColor: '#fff', borderWidth: 2 },
          label: { show: false },
          emphasis: { label: { show: true, fontSize: 16, fontWeight: 'bold' } },
          data: slots.map(function (s) {
            return { name: s.timeSlot, value: s.count };
          }),
          color: ['#409EFF', '#67C23A', '#E6A23C', '#F56C6C', '#909399', '#B37FEB', '#36CFC9', '#FF85C0']
        }
      ]
    });
  }
}

async function loadStats() {
  try {
    const params = {};
    if (dateRange.value && dateRange.value.length === 2) {
      params.startDate = dateRange.value[0];
      params.endDate = dateRange.value[1];
    }
    const res = await getActivityStats(params);
    stats.value = res.data || {};
    if (stats.value.venueStats) {
      stats.value.venueStats.forEach(function (v) {
        if (v.maxCapacity && v.maxCapacity > 0) {
          v.usageRate = ((v.appointmentCount / v.maxCapacity) * 100).toFixed(1);
        } else {
          v.usageRate = '0';
        }
      });
    }
    nextTick(function () {
      updateCharts();
    });
  } catch (err) {
    console.error(err);
  }
}

onMounted(function () {
  setupCharts();
  loadStats();
});

onUnmounted(function () {
  window.removeEventListener('resize', handleResize);
  venueChart?.dispose();
  statusChart?.dispose();
  monthChart?.dispose();
  deptChart?.dispose();
  timeSlotChart?.dispose();
});
</script>

<style lang="scss" scoped>
.stats-root {
  padding: 0;
}

.stats-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgb(0, 0, 0, 4%);
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 20px;
}

.stats-title {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.stats-filter {
  margin: 0;
}

.stats-date-picker {
  width: 260px;
}

.overview-cards {
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(4, 1fr);
  margin-bottom: 20px;
}

.overview-card {
  position: relative;
  display: flex;
  align-items: center;
  padding: 24px;
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgb(0, 0, 0, 4%);
  transition:
    transform 0.2s,
    box-shadow 0.2s;
  gap: 16px;
  overflow: hidden;

  &:hover {
    box-shadow: 0 6px 20px rgb(0, 0, 0, 8%);
    transform: translateY(-2px);
  }
}

.card-icon {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-shrink: 0;
  width: 52px;
  height: 52px;
  border-radius: 12px;
}

.card-blue .card-icon {
  color: #409eff;
  background: linear-gradient(135deg, #e8f4fd, #d0e8fb);
}

.card-green .card-icon {
  color: #67c23a;
  background: linear-gradient(135deg, #e8f8e8, #c8efc8);
}

.card-orange .card-icon {
  color: #e6a23c;
  background: linear-gradient(135deg, #fef4e8, #fde4c8);
}

.card-red .card-icon {
  color: #f56c6c;
  background: linear-gradient(135deg, #fde8e8, #fbc8c8);
}

.card-accent {
  position: absolute;
  top: 0;
  right: 0;
  bottom: 0;
  width: 4px;
}

.card-blue .card-accent {
  background: #409eff;
}
.card-green .card-accent {
  background: #67c23a;
}
.card-orange .card-accent {
  background: #e6a23c;
}
.card-red .card-accent {
  background: #f56c6c;
}

.card-body {
  flex: 1;
  min-width: 0;
}

.card-label {
  font-size: 13px;
  color: #909399;
  margin-bottom: 6px;
}

.card-value {
  font-size: 28px;
  font-weight: 700;
  line-height: 1.2;
  color: #303133;
}

.chart-grid {
  display: grid;
  gap: 16px;
  grid-template-columns: repeat(2, 1fr);
  margin-bottom: 20px;
}

.chart-panel {
  background: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgb(0, 0, 0, 4%);
  overflow: hidden;
}

.chart-panel-full {
  grid-column: 1 / -1;
}

.panel-header {
  padding: 16px 20px;
  border-bottom: 1px solid #f0f0f0;
}

.panel-title {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}

.panel-body {
  padding: 16px 20px 20px;
}

.chart-box {
  width: 100%;
  height: 320px;
}

.chart-box-lg {
  width: 100%;
  height: 360px;
}

.table-panel {
  margin-bottom: 20px;

  .stats-table {
    .usage-cell {
      display: flex;
      align-items: center;
      gap: 10px;

      .el-progress {
        flex: 1;
      }

      .usage-text {
        min-width: 48px;
        font-size: 13px;
        color: #606266;
        text-align: right;
        white-space: nowrap;
      }
    }
  }
}

@media (width <= 1200px) {
  .overview-cards {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (width <= 768px) {
  .overview-cards {
    grid-template-columns: 1fr;
  }

  .chart-grid {
    grid-template-columns: 1fr;
  }

  .chart-panel-full {
    grid-column: auto;
  }

  .stats-header {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
