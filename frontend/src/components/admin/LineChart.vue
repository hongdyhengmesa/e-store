<template>
  <Line :data="data" :options="options" :aria-label="title || data.datasets[0].label" />
</template>

<script setup>
import { Line } from 'vue-chartjs'
import { Chart, Tooltip, Legend, LineElement, CategoryScale, LinearScale, PointElement, Filler } from 'chart.js'
import { computed } from 'vue'

Chart.register(Tooltip, Legend, LineElement, CategoryScale, LinearScale, PointElement, Filler)

const props = defineProps({
  data: { type: Object, required: true },
  title: { type: String, default: '' },
})

const options = computed(() => {
  const money = props.data.datasets[0].label === 'Revenue'
  const format = (value) => (money ? '$' : '') + Number(value).toLocaleString('en-US')
  return {
    responsive: true,
    maintainAspectRatio: false,
    animation: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? false : { duration: 400 },
    interaction: { mode: 'index', intersect: false },
    plugins: {
      legend: { display: false },
      tooltip: {
        backgroundColor: '#0f172a',
        padding: 12,
        displayColors: false,
        callbacks: { label: context => format(context.parsed.y) },
      },
    },
    scales: {
      y: {
        beginAtZero: true,
        border: { display: false, dash: [4, 4] },
        grid: { color: '#e2e8f0', drawTicks: false },
        ticks: { padding: 10, precision: money ? 2 : 0, maxTicksLimit: 6, callback: format },
      },
      x: {
        grid: { display: false },
        border: { display: false },
        ticks: { padding: 10, maxRotation: 0 },
      },
    },
  }
})
</script>
