<template>
    <div>
        <el-table :data="tableData" style="width: 100%">
            <el-table-column prop="attributeName" label="属性名称" width="180">
            </el-table-column>
            <el-table-column prop="attributeCode" label="属性编码" width="180">
            </el-table-column>
            <el-table-column prop="relationship" label="关联关系" width="180">
                <template slot-scope="scope">
                    <el-select v-model="scope.row.relationship" placeholder="请选择">
                        <el-option v-for="item in conditionOptions" :key="item.value" :label="item.label"
                            :value="item.value">
                        </el-option>
                    </el-select>
                </template>

            </el-table-column>
            <el-table-column prop="attributeOptions" label="属性值" width="180">
                <template slot-scope="scope">
                    <el-select v-model="scope.row.attributeValues" clearable multiple class="w-full" @change="changeOptions(scope.row)"
                        v-if="scope.row.attributeCode == 'categoryId'">
                        <el-option v-for="item in categoryList" :key="item.value" :label="item.label" :value="item.value">
                        </el-option>
                    </el-select>
                    <el-select v-model="scope.row.attributeValues" clearable multiple class="w-full" @change="changeOptions(scope.row)"
                        v-if="scope.row.attributeCode == 'brand'">
                        <el-option v-for="item in brands" :key="item.value" :label="item.label" :value="item.value">
                        </el-option>
                    </el-select>
                    <el-select v-model="scope.row.attributeValues" clearable multiple class="w-full" @change="changeOptions(scope.row)"
                        v-if="scope.row.attributeCode == 'category'">
                        <el-option v-for="item in categorys" :key="item.value" :label="item.label" :value="item.value">
                        </el-option>
                    </el-select>
                    <el-select v-model="scope.row.attributeValues" clearable multiple class="w-full" @change="changeOptions(scope.row)"
                        v-if="scope.row.attributeCode == 'channel'">
                        <el-option v-for="item in channels" :key="item.value" :label="item.label" :value="item.value">
                        </el-option>
                    </el-select>
                    <el-select v-model="scope.row.attributeValues" clearable multiple class="w-full" @change="changeOptions(scope.row)"
                        v-if="scope.row.attributeCode == 'marketClassify'">
                        <el-option v-for="item in marketClassifies" :key="item.value" :label="item.label"
                            :value="item.value">
                        </el-option>
                    </el-select>
                </template>
            </el-table-column>
            <el-table-column prop="attributeValue" label="-">
                <template slot-scope="scope">
                    <el-input v-model="scope.row.attributeValue" placeholder="请输入内容"></el-input>
                </template>
            </el-table-column>
        </el-table>
        <el-form ref="form" :model="form" label-width="80px">
            <el-form-item label="结果">
                <el-input type="textarea" v-model="form.jsonResult"></el-input>
            </el-form-item>
            <el-form-item>
                <el-button type="primary" @click="toJson">生成JSON</el-button>
                <el-button>取消</el-button>
            </el-form-item>
        </el-form>
    </div>
</template>
<script>
import commodityCenterApi from '@/api/commodityCenter.js'
import { array } from '@oppein/op-web-form'
export default {
    data() {
        return {
            form: {
                jsonResult: '',
            },
            tableData: [{
                attributeName: '产品分类',
                attributeCode: 'categoryId',
                relationship: 'EQ',
                attributeValues: [],
                attributeValue: ""
            },
            {
                attributeName: '一级目录',
                attributeCode: 'classify1',
                relationship: 'EQ',
                attributeValues: [],
                attributeValue: ""
            },
            {
                attributeName: '品牌',
                attributeCode: 'brand',
                relationship: 'EQ',
                attributeValues: [],
                attributeValue: ""
            }, {
                attributeName: '品类',
                attributeCode: 'category',
                relationship: 'EQ',
                attributeValues: [],
                attributeValue: ""
            }, {
                attributeName: '渠道编码',
                attributeCode: 'channel',
                relationship: 'EQ',
                attributeValues: [],
                attributeValue: ""
            },
            {
                attributeName: '事业线',
                attributeCode: 'marketClassify',
                relationship: 'EQ',
                attributeValues: [],
                attributeValue: ""
            }],
            conditionOptions: [{
                value: 'EQ',
                label: '等于'
            }, {
                value: 'IN',
                label: '介于'
            }],
            categoryList: [],
            brands: [],
            categorys: [],
            channels: [],
            marketClassifies: [],
        }
    },
    created() {
        this.initOptions()
    },
    methods: {
        initOptions() {
            commodityCenterApi.getCategoryList({ pageSize: 100 }).then((res) => {
                this.categoryList = res.map((item) => ({
                    label: item.name,
                    value: item.id,
                }))
            }),
            commodityCenterApi.getMarketClassifyList().then((res) => {
                this.marketClassifies = res.map((item) => ({
                    label: item.marketClassifyName,
                    value: item.marketClassifyCode,
                }))
            }),
            commodityCenterApi.systemData().then((res) => {
                this.brands = res.brands.map((item) => ({
                    label: item.name,
                    value: item.value,
                }));
                this.categorys = res.categorys.map((item) => ({
                    label: item.name,
                    value: item.value,
                }));
                this.channels = res.channels.map((item) => ({
                    label: item.name,
                    value: item.value,
                }));
            })
        },
        changeOptions(row) {
            console.log(row);
            if(row.attributeValues!=null && row.attributeValues.length > 0){
                row.attributeValue = row.attributeValues.join();
            }
        },
        toJson() {
            var tableDataList = this.tableData;
            var turnList = [];
            turnList = tableDataList.filter((item) => item.attributeValue != '').map((item) => ({
                    attributeCode: item.attributeCode,
                    attributeValue: item.attributeValue,
                    //attributeValue: item.attributeValue instanceof Array ? item.attributeValue.join() : item.attributeValue,
                    relationship: item.relationship,
                }));
            this.form.jsonResult = JSON.stringify(turnList);
        },
    }
}
</script>