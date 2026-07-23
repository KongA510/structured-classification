/**
 * 分类树模拟数据
 * 包含完整的 XML 树字符串 + id→ItemType 映射
 */
import type { ClassTreeNode } from '@/types'

// ============================================================
// 完整分类树 XML（多层级结构）
// ============================================================

export const CLASS_XML = `<class id="B88C14B99EF449828C5D926E39EE8B89" name="结构化文件分类">
  <class id="18E5BBA5681C4B58A9BFC3435B748D0F" name="可靠性文件">
    <class id="E4F939C51A5844EFA85EF0B9ACF57E35" name="产品可靠性设计方案" />
    <class id="CA2987E1047144388727681C565C2206" name="产品可靠性实验方法" />
    <class id="A130ECC284B6480DB727D435F08C073D" name="产品可靠性实验报告" />
    <class id="ABADB96B41C04632A801A6EB68A728A0" name="产品可靠性控制方案" />
  </class>
  <class id="30488CCB3354409B80CDED615793CD1D" name="报告类文件">
    <class id="9DABAB156FC24DF5B9C994AA7D0C9EEB" name="技术可行性分析报告" />
    <class id="7287470966384667A669DB8A6FBF7DCC" name="测试报告" />
    <class id="4008E0F5646E4C6BA673CBE632440923" name="客户验证报告" />
    <class id="94B118B163454F6C88F6E44FC5C5A1FE" name="样品总结报告" />
    <class id="ADF9E07C5B30415A871ADF183F8C5A2F" name="新物料认证报告" />
    <class id="21427DDB291B435DA5363A08F765EE9F" name="工装夹具验证报告" />
    <class id="0C8104F42E384576988CD423819B893A" name="NPI总结报告" />
  </class>
  <class id="777406D996A04950BEB42755F1F630FF" name="产品文件">
    <class id="B221E73831834BFAA56D526BEA0AD95B" name="产品需求文档" />
    <class id="15BB94983A3B4634900AF05DAED801A7" name="产品需求跟踪矩阵" />
    <class id="A282FA047F3F4505A2DCCBBA7BAE6A58" name="材料分析展开表" />
    <class id="57F2A62133514B079B3808BD9739B2CD" name="产品规格书" />
    <class id="F0234F4AB8A7467E82BDAD52F950206C" name="BOM" />
    <class id="8E500D3022FF4F15ABFD629D286B9614" name="表单" />
  </class>
  <class id="2FDDFFFEF3704339B61C7F22A9D3AFA3" name="设计文件">
    <class id="F850F1E9F670400889397B692EC6D98A" name="外延设计版图" />
    <class id="59A6071B5B3B4595B4049C924D3AFDFE" name="光刻板图纸" />
    <class id="1D05B541AC394FA38A33B6BA0E7D3F2E" name="设计检查单" />
  </class>
  <class id="48952F967ED44FAC820DBCCDF6EFC999" name="项目文件">
    <class id="461020B765CD4B75A14D6D22688BFA01" name="项目需求说明书" />
    <class id="492B0E37ED424829BA863EDEBDBE7B47" name="需求分析表" />
    <class id="05AF57D3D67F48E1B38E310A76B33767" name="需求评审表" />
    <class id="D557E10D202A4586BFD1A69EB09F4267" name="项目开发任务书" />
    <class id="0C651AECFC6F42BA9D999BA6DA8F16DE" name="立项阶段评审表" />
    <class id="80665A715F8F457FB5DEDD274DBB1E3C" name="项目计划书" />
    <class id="95802925D78940849B9178816F1AA69B" name="项目计划表" />
    <class id="09008CF590E445538FDB2543AD5850D5" name="计划阶段评审表" />
    <class id="7549532E6C85434D882E80881081542E" name="测试计划" />
    <class id="39C772FED59943DB9755833C4681624D" name="问题日志" />
    <class id="63864984360F483E94C86414D3B44F3E" name="变更申请单" />
    <class id="6A9A5E6723C64DECB355BEC74477B357" name="变更日志" />
    <class id="12AF3071A2F144489DF39E44AD58C9E9" name="NPI产品目标" />
    <class id="8D338940C8884B559A8CF41BEF643792" name="样品阶段评审表" />
    <class id="C9BF28CE1F9A4D10BD50BB20B98B81F3" name="小批量试产计划" />
    <class id="1402640A6B0F47A2946061B605E779F1" name="NPI阶段评审表" />
    <class id="9DB43F9B34E54C53A93224D53A4512B0" name="经验教训登记册" />
    <class id="407405320C0B4D6181C317806B02DE08" name="项目总结报告" />
  </class>
</class>`

// ============================================================
// 分类 ID → ItemType 名称映射（每个叶子节点对应一个 ItemType）
// 实际通过 Aras Method IC_getItemTypeByClassId 获取
// ============================================================

export const CLASS_TO_ITEMTYPE: Record<string, string> = {
  // 可靠性文件
  'E4F939C51A5844EFA85EF0B9ACF57E35': 'ReliabilityDesignProposal',
  'CA2987E1047144388727681C565C2206': 'ReliabilityTestMethod',
  'A130ECC284B6480DB727D435F08C073D': 'ReliabilityTestReport',
  'ABADB96B41C04632A801A6EB68A728A0': 'ReliabilityControlPlan',
  // 报告类文件
  '9DABAB156FC24DF5B9C994AA7D0C9EEB': 'TechFeasibilityReport',
  '7287470966384667A669DB8A6FBF7DCC': 'TestReport',
  '4008E0F5646E4C6BA673CBE632440923': 'CustomerValidationReport',
  '94B118B163454F6C88F6E44FC5C5A1FE': 'SampleSummaryReport',
  'ADF9E07C5B30415A871ADF183F8C5A2F': 'NewMaterialCertReport',
  '21427DDB291B435DA5363A08F765EE9F': 'FixtureValidationReport',
  '0C8104F42E384576988CD423819B893A': 'NPISummaryReport',
  // 产品文件
  'B221E73831834BFAA56D526BEA0AD95B': 'ProductRequirementsDoc',
  '15BB94983A3B4634900AF05DAED801A7': 'RequirementsTraceMatrix',
  'A282FA047F3F4505A2DCCBBA7BAE6A58': 'MaterialAnalysisSheet',
  '57F2A62133514B079B3808BD9739B2CD': 'ProductSpecification',
  'F0234F4AB8A7467E82BDAD52F950206C': 'BOM',
  '8E500D3022FF4F15ABFD629D286B9614': 'Form',
  // 设计文件
  'F850F1E9F670400889397B692EC6D98A': 'EpitaxialDesignLayout',
  '59A6071B5B3B4595B4049C924D3AFDFE': 'LithographyDrawing',
  '1D05B541AC394FA38A33B6BA0E7D3F2E': 'DesignChecklist',
  // 项目文件
  '461020B765CD4B75A14D6D22688BFA01': 'ProjectRequirementsSpec',
  '492B0E37ED424829BA863EDEBDBE7B47': 'RequirementsAnalysisSheet',
  '05AF57D3D67F48E1B38E310A76B33767': 'RequirementsReviewSheet',
  'D557E10D202A4586BFD1A69EB09F4267': 'ProjectDevTaskBook',
  '0C651AECFC6F42BA9D999BA6DA8F16DE': 'ProjectInitiationReview',
  '80665A715F8F457FB5DEDD274DBB1E3C': 'ProjectProposal',
  '95802925D78940849B9178816F1AA69B': 'ProjectSchedule',
  '09008CF590E445538FDB2543AD5850D5': 'PlanningPhaseReview',
  '7549532E6C85434D882E80881081542E': 'TestPlan',
  '39C772FED59943DB9755833C4681624D': 'IssueLog',
  '63864984360F483E94C86414D3B44F3E': 'ChangeRequestForm',
  '6A9A5E6723C64DECB355BEC74477B357': 'ChangeLog',
  '12AF3071A2F144489DF39E44AD58C9E9': 'NPIProductTarget',
  '8D338940C8884B559A8CF41BEF643792': 'SamplePhaseReview',
  'C9BF28CE1F9A4D10BD50BB20B98B81F3': 'SmallBatchTrialPlan',
  '1402640A6B0F47A2946061B605E779F1': 'NIPhaseReview',
  '9DB43F9B34E54C53A93224D53A4512B0': 'LessonsLearnedRegister',
  '407405320C0B4D6181C317806B02DE08': 'ProjectSummaryReport',
}

/** 预先解析好的分类树（缓存） */
let _cachedTree: ClassTreeNode | null = null

export function getCachedTree(): ClassTreeNode | null {
  return _cachedTree
}

export function setCachedTree(tree: ClassTreeNode): void {
  _cachedTree = tree
}
