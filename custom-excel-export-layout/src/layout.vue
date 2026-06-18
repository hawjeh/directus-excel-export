<template>
  <div class="excel-layout">
    <v-button secondary @click="exportExcel">
      <v-icon name="download" />
      Export Excel
    </v-button>
  </div>
</template>

<script setup>
const props = defineProps({
  collection: Object,
  filter: Object,
  search: Object,
  layoutQuery: Object,
  api: Object,
});

async function exportExcel() {
  const collectionName = props.collection?.value ?? props.collection;

  const response = await props.api.post(
    `/excel-export/${collectionName}`,
    {
      query: {
        filter: props.filter?.value ?? props.filter,
        search: props.search?.value ?? props.search,
        sort: props.layoutQuery?.value?.sort ?? props.layoutQuery?.sort,
      },
    },
    { responseType: 'blob' }
  );

  const blob = new Blob([response.data], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  });

  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');

  link.href = url;
  link.download = `${collectionName}.xlsx`;
  link.click();

  window.URL.revokeObjectURL(url);
}
</script>

<style scoped>
.excel-layout {
  padding: 24px;
}
</style>