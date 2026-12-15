<script setup>
    import { Icon } from '@iconify/vue'
    import { onMounted, ref } from 'vue';
    import { useRouter } from 'vue-router';
    import api from '../services/api';
    import { formatDate } from '../utils';

    const listReport = ref([])
    const router = useRouter()
    const isLoading = ref(false)
    const activeButton = ref("Semua")

    const listButton = ref([
        { name: "Semua", path: '/report-items' },
        { name: "Animal", path: '/report-items/animal'},
        { name: "Person", path: '/report-items/person'},
        { name: "Items", path: '/report-items/items'}
    ])

    const getReport = async () => {
        isLoading.value = true
        try{
            const res = await api('/report-items')
            listReport.value = res.data?.data
        }
        catch(err){

        }
        finally{
            isLoading.value = false
        }
    }

    onMounted(() => {
        getReport()
    })
</script>

<template>
    <div class="w-full">
        <!-- Landing -->
        <section class="bg-gray-200 min-h-screen flex flex-col justify-center items-center">
            <div class="w-1/3 flex items-center flex-col gap-4">
                <h3 class="font-bold text-7xl text-yellow-400">FindIt</h3>
                <p class="text-gray-500 font-semibold text-center">Lost something valuable or found an item left behind? Easily report, search, and reconnect lost belongings with their rightful owners in just a few clicks.</p>
                <button class="mt-5 px-20 py-3 font-semibold text-white rounded-full bg-linear-to-r from-yellow-400 to-orange-400 hover:from-yellow-500 hover:to-orange-500 transition shadow shadow-yellow-400">Find My Items</button>
            </div>
        </section>

        <!-- Preview -->
        <section class="min-h-screen p-[5vh] pl-15 pr-15">
            <div class="flex flex-col justify-center items-center gap-[7vh]">
                <!-- Title -->
                <h3 class="font-bold text-4xl text-center">Recent Report Near You're Distance</h3>

                <main class="flex flex-col gap-[5vh] items-center">
                    <!-- Button Filter -->
                    <div class="flex gap-5">
                        <button :class="btn.name === activeButton ? 'from-yellow-400 to-orange-500 text-white' : 'from-yellow-300 to-orange-300 text-gray-600'" class="bg-linear-to-r hover:from-yellow-500 hover:to-orange-500 px-10 py-1 rounded-full font-semibold hover:text-white" v-for="btn in listButton">{{ btn.name }}</button>
                </div>

                <!-- List Report -->
                <div class="flex flex-wrap gap-5 justify-center">
                    <div v-for="report in listReport" class="shadow bg-gray-200 rounded-md p-3 w-60 flex flex-col gap-4">
                        <img src="/src/assets/vite.svg">
                        <div class="flex flex-col">
                            <h3 class="font-bold text-xl">{{ report.report_title }}</h3>
                            <h3 class="text-sm">{{ report.report_description }}</h3>
                            <span class="flex gap-2 items-center"><Icon icon="akar-icons:location" />{{ report.location }}</span>
                            <span class="flex gap-2 items-center"><Icon icon="andrsrxn:clock-time"/>{{ formatDate(report.items_time )}}</span>
                        </div>

                    </div>
                </div>
                </main>
            </div>
        </section>
    </div>
</template>