<template>
    <span ref="container" :id="$id" :class="cx('root')" :style="sx('root')" :data-p="containerDataP" v-bind="ptmi('root')">
        <InputText
            v-if="!inline"
            :ref="inputRef"
            :id="inputId"
            role="combobox"
            :class="[inputClass, cx('pcInputText')]"
            :style="inputStyle"
            :defaultValue="inputFieldValue"
            :placeholder="placeholder"
            :name="name"
            :size="size"
            :invalid="invalid"
            :variant="variant"
            :fluid="fluid"
            :required="required"
            :unstyled="unstyled"
            autocomplete="off"
            aria-autocomplete="none"
            aria-haspopup="dialog"
            :aria-expanded="overlayVisible"
            :aria-controls="overlayVisible ? panelId : undefined"
            :aria-labelledby="ariaLabelledby"
            :aria-label="ariaLabel"
            inputmode="none"
            :disabled="disabled"
            :readonly="!manualInput || readonly"
            :tabindex="0"
            @input="onInput"
            @click="onInputClick"
            @focus="onFocus"
            @blur="onBlur"
            @keydown="onKeyDown"
            :data-p-has-dropdown="showIcon && iconDisplay === 'button' && !inline"
            :data-p-has-e-icon="showIcon && iconDisplay === 'input' && !inline"
            :pt="ptm('pcInputText')"
        />
        <slot v-if="showClear && !inline" name="clearicon" :class="cx('clearIcon')" :clearCallback="onClearClick">
            <TimesIcon ref="clearIcon" :class="[cx('clearIcon')]" @click="onClearClick" v-bind="ptm('clearIcon')" />
        </slot>
        <slot v-if="showIcon && iconDisplay === 'button' && !inline" name="dropdownbutton" :toggleCallback="onButtonClick">
            <button
                :class="cx('dropdown')"
                :disabled="disabled"
                @click="onButtonClick"
                type="button"
                :aria-label="getPrimeVue().config.locale.chooseDate"
                aria-haspopup="dialog"
                :aria-expanded="overlayVisible"
                :aria-controls="panelId"
                v-bind="ptm('dropdown')"
            >
                <slot name="dropdownicon" :class="icon">
                    <component :is="icon ? 'span' : 'CalendarIcon'" :class="icon" v-bind="ptm('dropdownIcon')" />
                </slot>
            </button>
        </slot>
        <template v-else-if="showIcon && iconDisplay === 'input' && !inline">
            <span v-if="$slots.inputicon || showIcon" :class="cx('inputIconContainer')" :data-p="inputIconDataP" v-bind="ptm('inputIconContainer')">
                <slot name="inputicon" :class="cx('inputIcon')" :clickCallback="onButtonClick">
                    <component :is="icon ? 'i' : 'CalendarIcon'" :class="[icon, cx('inputIcon')]" @click="onButtonClick" v-bind="ptm('inputicon')" />
                </slot>
            </span>
        </template>
        <Portal :appendTo="appendTo" :disabled="inline">
            <transition name="p-anchored-overlay" @enter="onOverlayEnter($event)" @after-enter="onOverlayEnterComplete" @after-leave="onOverlayAfterLeave" @leave="onOverlayLeave" v-bind="ptm('transition')">
                <div
                    v-if="inline || overlayVisible"
                    :ref="overlayRef"
                    :id="panelId"
                    :class="[cx('panel'), panelClass]"
                    :style="panelStyle"
                    :role="inline ? null : 'dialog'"
                    :aria-modal="inline ? null : 'true'"
                    :aria-label="getPrimeVue().config.locale.chooseDate"
                    @click="onOverlayClick"
                    @keydown="onOverlayKeyDown"
                    @mouseup="onOverlayMouseUp"
                    :data-p="panelDataP"
                    v-bind="ptm('panel')"
                >
                    <template v-if="!timeOnly">
                        <div :class="cx('calendarContainer')" v-bind="ptm('calendarContainer')">
                            <div v-for="(month, groupIndex) of months" :key="month.month + month.year" :class="cx('calendar')" v-bind="ptm('calendar')">
                                <div :class="cx('header')" v-bind="ptm('header')">
                                    <slot name="header"></slot>
                                    <slot name="prevbutton" :actionCallback="(event) => onPrevButtonClick(event)" :keydownCallback="(event) => onContainerButtonKeydown(event)" :ariaLabel="prevButtonAriaLabel">
                                        <Button
                                            v-show="groupIndex === 0"
                                            :ref="previousButtonRef"
                                            :class="cx('pcPrevButton')"
                                            :disabled="disabled"
                                            :aria-label="prevButtonAriaLabel"
                                            :unstyled="unstyled"
                                            @click="onPrevButtonClick"
                                            @keydown="onContainerButtonKeydown"
                                            v-bind="navigatorButtonProps"
                                            :pt="ptm('pcPrevButton')"
                                            data-pc-group-section="navigator"
                                        >
                                            <template #icon="slotProps">
                                                <slot name="previcon">
                                                    <component :is="prevIcon ? 'span' : 'ChevronLeftIcon'" :class="[prevIcon, slotProps.class]" v-bind="ptm('pcPrevButton')['icon']" />
                                                </slot>
                                            </template>
                                        </Button>
                                    </slot>
                                    <div :class="cx('title')" v-bind="ptm('title')">
                                        <template v-if="getPrimeVue().config.locale.showMonthAfterYear">
                                            <button
                                                v-if="currentView !== 'year'"
                                                type="button"
                                                @click="switchToYearView"
                                                @keydown="onContainerButtonKeydown"
                                                :class="cx('selectYear')"
                                                :disabled="switchViewButtonDisabled"
                                                :aria-label="getPrimeVue().config.locale.chooseYear"
                                                v-bind="ptm('selectYear')"
                                                data-pc-group-section="view"
                                            >
                                                {{ getYear(month) }}
                                            </button>
                                            <button
                                                v-if="currentView === 'date'"
                                                type="button"
                                                @click="switchToMonthView"
                                                @keydown="onContainerButtonKeydown"
                                                :class="cx('selectMonth')"
                                                :disabled="switchViewButtonDisabled"
                                                :aria-label="getPrimeVue().config.locale.chooseMonth"
                                                v-bind="ptm('selectMonth')"
                                                data-pc-group-section="view"
                                            >
                                                {{ getMonthName(month.month) }}
                                            </button>
                                        </template>
                                        <template v-else>
                                            <button
                                                v-if="currentView === 'date'"
                                                type="button"
                                                @click="switchToMonthView"
                                                @keydown="onContainerButtonKeydown"
                                                :class="cx('selectMonth')"
                                                :disabled="switchViewButtonDisabled"
                                                :aria-label="getPrimeVue().config.locale.chooseMonth"
                                                v-bind="ptm('selectMonth')"
                                                data-pc-group-section="view"
                                            >
                                                {{ getMonthName(month.month) }}
                                            </button>
                                            <button
                                                v-if="currentView !== 'year'"
                                                type="button"
                                                @click="switchToYearView"
                                                @keydown="onContainerButtonKeydown"
                                                :class="cx('selectYear')"
                                                :disabled="switchViewButtonDisabled"
                                                :aria-label="getPrimeVue().config.locale.chooseYear"
                                                v-bind="ptm('selectYear')"
                                                data-pc-group-section="view"
                                            >
                                                {{ getYear(month) }}
                                            </button>
                                        </template>
                                        <span v-if="currentView === 'year'" :class="cx('decade')" v-bind="ptm('decade')">
                                            <slot name="decade" :years="yearPickerValues"> {{ yearPickerValues[0].value }} - {{ yearPickerValues[yearPickerValues.length - 1].value }} </slot>
                                        </span>
                                    </div>
                                    <slot name="nextbutton" :actionCallback="(event) => onNextButtonClick(event)" :keydownCallback="(event) => onContainerButtonKeydown(event)" :ariaLabel="nextButtonAriaLabel">
                                        <Button
                                            v-show="numberOfMonths === 1 ? true : groupIndex === numberOfMonths - 1"
                                            :ref="nextButtonRef"
                                            :class="cx('pcNextButton')"
                                            :disabled="disabled"
                                            :aria-label="nextButtonAriaLabel"
                                            :unstyled="unstyled"
                                            @click="onNextButtonClick"
                                            @keydown="onContainerButtonKeydown"
                                            v-bind="navigatorButtonProps"
                                            :pt="ptm('pcNextButton')"
                                            data-pc-group-section="navigator"
                                        >
                                            <template #icon="slotProps">
                                                <slot name="nexticon">
                                                    <component :is="nextIcon ? 'span' : 'ChevronRightIcon'" :class="[nextIcon, slotProps.class]" v-bind="ptm('pcNextButton')['icon']" />
                                                </slot>
                                            </template>
                                        </Button>
                                    </slot>
                                </div>
                                <table v-if="currentView === 'date'" :class="cx('dayView')" role="grid" v-bind="ptm('dayView')">
                                    <thead v-bind="ptm('tableHeader')">
                                        <tr v-bind="ptm('tableHeaderRow')">
                                            <th v-if="showWeek" scope="col" :class="cx('weekHeader')" v-bind="ptm('weekHeader', { context: { disabled: showWeek } })" :data-p-disabled="showWeek" data-pc-group-section="tableheadercell">
                                                <slot name="weekheaderlabel">
                                                    <span v-bind="ptm('weekHeaderLabel', { context: { disabled: showWeek } })" data-pc-group-section="tableheadercelllabel">
                                                        {{ weekHeaderLabel }}
                                                    </span>
                                                </slot>
                                            </th>
                                            <th v-for="weekDay of weekDays" :key="weekDay" scope="col" :abbr="weekDay" v-bind="ptm('tableHeaderCell')" data-pc-group-section="tableheadercell" :class="cx('weekDayCell')">
                                                <span :class="cx('weekDay')" v-bind="ptm('weekDay')" data-pc-group-section="tableheadercelllabel">{{ weekDay }}</span>
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody v-bind="ptm('tableBody')">
                                        <tr v-for="(week, i) of month.dates" :key="week[0].day + '' + week[0].month" v-bind="ptm('tableBodyRow')">
                                            <td v-if="showWeek" :class="cx('weekNumber')" v-bind="ptm('weekNumber')" data-pc-group-section="tablebodycell">
                                                <span :class="cx('weekLabelContainer')" v-bind="ptm('weekLabelContainer', { context: { disabled: showWeek } })" :data-p-disabled="showWeek" data-pc-group-section="tablebodycelllabel">
                                                    <slot name="weeklabel" :weekNumber="month.weekNumbers[i]">
                                                        <span v-if="month.weekNumbers[i] < 10" style="visibility: hidden" v-bind="ptm('weekLabel')">0</span>
                                                        {{ month.weekNumbers[i] }}
                                                    </slot>
                                                </span>
                                            </td>
                                            <td
                                                v-for="date of week"
                                                :key="date.day + '' + date.month"
                                                :aria-label="date.day"
                                                :class="cx('dayCell', { date })"
                                                v-bind="
                                                    ptm('dayCell', {
                                                        context: {
                                                            date,
                                                            today: date.today,
                                                            otherMonth: date.otherMonth,
                                                            selected: isSelected(date),
                                                            disabled: !date.selectable
                                                        }
                                                    })
                                                "
                                                :data-p-today="date.today"
                                                :data-p-other-month="date.otherMonth"
                                                data-pc-group-section="tablebodycell"
                                            >
                                                <span
                                                    v-if="showOtherMonths || !date.otherMonth"
                                                    v-ripple
                                                    :class="cx('day', { date })"
                                                    @click="onDateSelect($event, date)"
                                                    draggable="false"
                                                    @keydown="onDateCellKeydown($event, date, groupIndex)"
                                                    :aria-selected="isSelected(date)"
                                                    :aria-disabled="!date.selectable"
                                                    v-bind="
                                                        ptm('day', {
                                                            context: {
                                                                date,
                                                                today: date.today,
                                                                otherMonth: date.otherMonth,
                                                                selected: isSelected(date),
                                                                disabled: !date.selectable
                                                            }
                                                        })
                                                    "
                                                    :data-p="dayDataP(date)"
                                                    data-pc-group-section="tablebodycelllabel"
                                                >
                                                    <slot name="date" :date="date">{{ date.day }}</slot>
                                                </span>
                                                <div v-if="isSelected(date)" class="p-hidden-accessible" aria-live="polite" v-bind="ptm('hiddenSelectedDay')" :data-p-hidden-accessible="true">
                                                    {{ date.day }}
                                                </div>
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                        </div>
                        <div v-if="currentView === 'month'" :class="cx('monthView')" v-bind="ptm('monthView')">
                            <span
                                v-for="(m, i) of monthPickerValues"
                                :key="m"
                                v-ripple
                                @click="onMonthSelect($event, { month: m, index: i })"
                                @keydown="onMonthCellKeydown($event, { month: m, index: i })"
                                :class="cx('month', { month: m, index: i })"
                                v-bind="
                                    ptm('month', {
                                        context: {
                                            month: m,
                                            monthIndex: i,
                                            selected: isMonthSelected(i),
                                            disabled: !m.selectable
                                        }
                                    })
                                "
                                :data-p-disabled="!m.selectable"
                                :data-p-selected="isMonthSelected(i)"
                            >
                                {{ m.value }}
                                <div v-if="isMonthSelected(i)" class="p-hidden-accessible" aria-live="polite" v-bind="ptm('hiddenMonth')" :data-p-hidden-accessible="true">
                                    {{ m.value }}
                                </div>
                            </span>
                        </div>
                        <div v-if="currentView === 'year'" :class="cx('yearView')" v-bind="ptm('yearView')">
                            <span
                                v-for="y of yearPickerValues"
                                :key="y.value"
                                v-ripple
                                @click="onYearSelect($event, y)"
                                @keydown="onYearCellKeydown($event, y)"
                                :class="cx('year', { year: y })"
                                v-bind="
                                    ptm('year', {
                                        context: {
                                            year: y,
                                            selected: isYearSelected(y.value),
                                            disabled: !y.selectable
                                        }
                                    })
                                "
                                :data-p-disabled="!y.selectable"
                                :data-p-selected="isYearSelected(y.value)"
                            >
                                {{ y.value }}
                                <div v-if="isYearSelected(y.value)" class="p-hidden-accessible" aria-live="polite" v-bind="ptm('hiddenYear')" :data-p-hidden-accessible="true">
                                    {{ y.value }}
                                </div>
                            </span>
                        </div>
                    </template>
                    <div v-if="(showTime || timeOnly) && currentView === 'date'" :class="cx('timePicker')" :data-p="timePickerDataP" v-bind="ptm('timePicker')">
                        <div class="p-hidden-accessible" aria-live="polite" v-bind="ptm('hiddenTime')" :data-p-hidden-accessible="true">
                            {{ formattedCurrentTime }}
                        </div>
                        <div :class="cx('hourPicker')" v-bind="ptm('hourPicker')" data-pc-group-section="timepickerContainer">
                            <slot name="hourincrementbutton" :callbacks="hourIncrementCallbacks">
                                <Button
                                    :class="cx('pcIncrementButton')"
                                    :aria-label="getPrimeVue().config.locale.nextHour"
                                    :unstyled="unstyled"
                                    @mousedown="onTimePickerElementMouseDown($event, 0, 1)"
                                    @mouseup="onTimePickerElementMouseUp($event)"
                                    @keydown="onContainerButtonKeydown"
                                    @mouseleave="onTimePickerElementMouseLeave()"
                                    @keydown.enter="onTimePickerElementMouseDown($event, 0, 1)"
                                    @keydown.space="onTimePickerElementMouseDown($event, 0, 1)"
                                    @keyup.enter="onTimePickerElementMouseUp($event)"
                                    @keyup.space="onTimePickerElementMouseUp($event)"
                                    v-bind="timepickerButtonProps"
                                    :pt="ptm('pcIncrementButton')"
                                    data-pc-group-section="timepickerbutton"
                                >
                                    <template #icon="slotProps">
                                        <slot name="incrementicon">
                                            <component :is="incrementIcon ? 'span' : 'ChevronUpIcon'" :class="[incrementIcon, slotProps.class]" v-bind="ptm('pcIncrementButton')['icon']" data-pc-group-section="timepickerlabel" />
                                        </slot>
                                    </template>
                                </Button>
                            </slot>
                            <span v-bind="ptm('hour')" data-pc-group-section="timepickerlabel">{{ formattedCurrentHour }}</span>
                            <slot name="hourdecrementbutton" :callbacks="hourDecrementCallbacks">
                                <Button
                                    :class="cx('pcDecrementButton')"
                                    :aria-label="getPrimeVue().config.locale.prevHour"
                                    :unstyled="unstyled"
                                    @mousedown="onTimePickerElementMouseDown($event, 0, -1)"
                                    @mouseup="onTimePickerElementMouseUp($event)"
                                    @keydown="onContainerButtonKeydown"
                                    @mouseleave="onTimePickerElementMouseLeave()"
                                    @keydown.enter="onTimePickerElementMouseDown($event, 0, -1)"
                                    @keydown.space="onTimePickerElementMouseDown($event, 0, -1)"
                                    @keyup.enter="onTimePickerElementMouseUp($event)"
                                    @keyup.space="onTimePickerElementMouseUp($event)"
                                    v-bind="timepickerButtonProps"
                                    :pt="ptm('pcDecrementButton')"
                                    data-pc-group-section="timepickerbutton"
                                >
                                    <template #icon="slotProps">
                                        <slot name="decrementicon">
                                            <component :is="decrementIcon ? 'span' : 'ChevronDownIcon'" :class="[decrementIcon, slotProps.class]" v-bind="ptm('pcDecrementButton')['icon']" data-pc-group-section="timepickerlabel" />
                                        </slot>
                                    </template>
                                </Button>
                            </slot>
                        </div>
                        <div v-bind="ptm('separatorContainer')" data-pc-group-section="timepickerContainer">
                            <span v-bind="ptm('separator')" data-pc-group-section="timepickerlabel">{{ timeSeparator }}</span>
                        </div>
                        <div :class="cx('minutePicker')" v-bind="ptm('minutePicker')" data-pc-group-section="timepickerContainer">
                            <slot name="minuteincrementbutton" :callbacks="minuteIncrementCallbacks">
                                <Button
                                    :class="cx('pcIncrementButton')"
                                    :aria-label="getPrimeVue().config.locale.nextMinute"
                                    :disabled="disabled"
                                    :unstyled="unstyled"
                                    @mousedown="onTimePickerElementMouseDown($event, 1, 1)"
                                    @mouseup="onTimePickerElementMouseUp($event)"
                                    @keydown="onContainerButtonKeydown"
                                    @mouseleave="onTimePickerElementMouseLeave()"
                                    @keydown.enter="onTimePickerElementMouseDown($event, 1, 1)"
                                    @keydown.space="onTimePickerElementMouseDown($event, 1, 1)"
                                    @keyup.enter="onTimePickerElementMouseUp($event)"
                                    @keyup.space="onTimePickerElementMouseUp($event)"
                                    v-bind="timepickerButtonProps"
                                    :pt="ptm('pcIncrementButton')"
                                    data-pc-group-section="timepickerbutton"
                                >
                                    <template #icon="slotProps">
                                        <slot name="incrementicon">
                                            <component :is="incrementIcon ? 'span' : 'ChevronUpIcon'" :class="[incrementIcon, slotProps.class]" v-bind="ptm('pcIncrementButton')['icon']" data-pc-group-section="timepickerlabel" />
                                        </slot>
                                    </template>
                                </Button>
                            </slot>
                            <span v-bind="ptm('minute')" data-pc-group-section="timepickerlabel">{{ formattedCurrentMinute }}</span>
                            <slot name="minutedecrementbutton" :callbacks="minuteDecrementCallbacks">
                                <Button
                                    :class="cx('pcDecrementButton')"
                                    :aria-label="getPrimeVue().config.locale.prevMinute"
                                    :disabled="disabled"
                                    :unstyled="unstyled"
                                    @mousedown="onTimePickerElementMouseDown($event, 1, -1)"
                                    @mouseup="onTimePickerElementMouseUp($event)"
                                    @keydown="onContainerButtonKeydown"
                                    @mouseleave="onTimePickerElementMouseLeave()"
                                    @keydown.enter="onTimePickerElementMouseDown($event, 1, -1)"
                                    @keydown.space="onTimePickerElementMouseDown($event, 1, -1)"
                                    @keyup.enter="onTimePickerElementMouseUp($event)"
                                    @keyup.space="onTimePickerElementMouseUp($event)"
                                    v-bind="timepickerButtonProps"
                                    :pt="ptm('pcDecrementButton')"
                                    data-pc-group-section="timepickerbutton"
                                >
                                    <template #icon="slotProps">
                                        <slot name="decrementicon">
                                            <component :is="decrementIcon ? 'span' : 'ChevronDownIcon'" :class="[decrementIcon, slotProps.class]" v-bind="ptm('pcDecrementButton')['icon']" data-pc-group-section="timepickerlabel" />
                                        </slot>
                                    </template>
                                </Button>
                            </slot>
                        </div>
                        <div v-if="showSeconds" :class="cx('separatorContainer')" v-bind="ptm('separatorContainer')" data-pc-group-section="timepickerContainer">
                            <span v-bind="ptm('separator')" data-pc-group-section="timepickerlabel">{{ timeSeparator }}</span>
                        </div>
                        <div v-if="showSeconds" :class="cx('secondPicker')" v-bind="ptm('secondPicker')" data-pc-group-section="timepickerContainer">
                            <slot name="secondincrementbutton" :callbacks="secondIncrementCallbacks">
                                <Button
                                    :class="cx('pcIncrementButton')"
                                    :aria-label="getPrimeVue().config.locale.nextSecond"
                                    :disabled="disabled"
                                    :unstyled="unstyled"
                                    @mousedown="onTimePickerElementMouseDown($event, 2, 1)"
                                    @mouseup="onTimePickerElementMouseUp($event)"
                                    @keydown="onContainerButtonKeydown"
                                    @mouseleave="onTimePickerElementMouseLeave()"
                                    @keydown.enter="onTimePickerElementMouseDown($event, 2, 1)"
                                    @keydown.space="onTimePickerElementMouseDown($event, 2, 1)"
                                    @keyup.enter="onTimePickerElementMouseUp($event)"
                                    @keyup.space="onTimePickerElementMouseUp($event)"
                                    v-bind="timepickerButtonProps"
                                    :pt="ptm('pcIncrementButton')"
                                    data-pc-group-section="timepickerbutton"
                                >
                                    <template #icon="slotProps">
                                        <slot name="incrementicon">
                                            <component :is="incrementIcon ? 'span' : 'ChevronUpIcon'" :class="[incrementIcon, slotProps.class]" v-bind="ptm('pcIncrementButton')['icon']" data-pc-group-section="timepickerlabel" />
                                        </slot>
                                    </template>
                                </Button>
                            </slot>
                            <span v-bind="ptm('second')" data-pc-group-section="timepickerlabel">{{ formattedCurrentSecond }}</span>
                            <slot name="seconddecrementbutton" :callbacks="secondDecrementCallbacks">
                                <Button
                                    :class="cx('pcDecrementButton')"
                                    :aria-label="getPrimeVue().config.locale.prevSecond"
                                    :disabled="disabled"
                                    :unstyled="unstyled"
                                    @mousedown="onTimePickerElementMouseDown($event, 2, -1)"
                                    @mouseup="onTimePickerElementMouseUp($event)"
                                    @keydown="onContainerButtonKeydown"
                                    @mouseleave="onTimePickerElementMouseLeave()"
                                    @keydown.enter="onTimePickerElementMouseDown($event, 2, -1)"
                                    @keydown.space="onTimePickerElementMouseDown($event, 2, -1)"
                                    @keyup.enter="onTimePickerElementMouseUp($event)"
                                    @keyup.space="onTimePickerElementMouseUp($event)"
                                    v-bind="timepickerButtonProps"
                                    :pt="ptm('pcDecrementButton')"
                                    data-pc-group-section="timepickerbutton"
                                >
                                    <template #icon="slotProps">
                                        <slot name="decrementicon">
                                            <component :is="decrementIcon ? 'span' : 'ChevronDownIcon'" :class="[decrementIcon, slotProps.class]" v-bind="ptm('pcDecrementButton')['icon']" data-pc-group-section="timepickerlabel" />
                                        </slot>
                                    </template>
                                </Button>
                            </slot>
                        </div>
                        <div v-if="hourFormat == '12'" :class="cx('separatorContainer')" v-bind="ptm('separatorContainer')" data-pc-group-section="timepickerContainer">
                            <span v-bind="ptm('separator')" data-pc-group-section="timepickerlabel">{{ timeSeparator }}</span>
                        </div>
                        <div v-if="hourFormat == '12'" :class="cx('ampmPicker')" v-bind="ptm('ampmPicker')">
                            <slot name="ampmincrementbutton" :toggleCallback="(event) => toggleAMPM(event)" :keydownCallback="(event) => onContainerButtonKeydown(event)">
                                <Button
                                    :class="cx('pcIncrementButton')"
                                    :aria-label="getPrimeVue().config.locale.am"
                                    :disabled="disabled"
                                    :unstyled="unstyled"
                                    @click="toggleAMPM($event)"
                                    @keydown="onContainerButtonKeydown"
                                    v-bind="timepickerButtonProps"
                                    :pt="ptm('pcIncrementButton')"
                                    data-pc-group-section="timepickerbutton"
                                >
                                    <template #icon="slotProps">
                                        <slot name="incrementicon" :class="cx('incrementIcon')">
                                            <component :is="incrementIcon ? 'span' : 'ChevronUpIcon'" :class="[cx('incrementIcon'), slotProps.class]" v-bind="ptm('pcIncrementButton')['icon']" data-pc-group-section="timepickerlabel" />
                                        </slot>
                                    </template>
                                </Button>
                            </slot>
                            <span v-bind="ptm('ampm')" data-pc-group-section="timepickerlabel">{{ pm ? getPrimeVue().config.locale.pm : getPrimeVue().config.locale.am }}</span>
                            <slot name="ampmdecrementbutton" :toggleCallback="(event) => toggleAMPM(event)" :keydownCallback="(event) => onContainerButtonKeydown(event)">
                                <Button
                                    :class="cx('pcDecrementButton')"
                                    :aria-label="getPrimeVue().config.locale.pm"
                                    :disabled="disabled"
                                    @click="toggleAMPM($event)"
                                    @keydown="onContainerButtonKeydown"
                                    v-bind="timepickerButtonProps"
                                    :pt="ptm('pcDecrementButton')"
                                    data-pc-group-section="timepickerbutton"
                                >
                                    <template #icon="slotProps">
                                        <slot name="decrementicon" :class="cx('decrementIcon')">
                                            <component :is="decrementIcon ? 'span' : 'ChevronDownIcon'" :class="[cx('decrementIcon'), slotProps.class]" v-bind="ptm('pcDecrementButton')['icon']" data-pc-group-section="timepickerlabel" />
                                        </slot>
                                    </template>
                                </Button>
                            </slot>
                        </div>
                    </div>
                    <div v-if="showButtonBar" :class="cx('buttonbar')" v-bind="ptm('buttonbar')">
                        <slot name="buttonbar" :todayCallback="(event) => onTodayButtonClick(event)" :clearCallback="(event) => onClearButtonClick(event)">
                            <slot name="todaybutton" :actionCallback="(event) => onTodayButtonClick(event)" :keydownCallback="(event) => onContainerButtonKeydown(event)">
                                <Button
                                    :label="todayLabel"
                                    @click="onTodayButtonClick($event)"
                                    :class="cx('pcTodayButton')"
                                    :unstyled="unstyled"
                                    @keydown="onContainerButtonKeydown"
                                    v-bind="todayButtonProps"
                                    :pt="ptm('pcTodayButton')"
                                    data-pc-group-section="button"
                                />
                            </slot>
                            <slot name="clearbutton" :actionCallback="(event) => onClearButtonClick(event)" :keydownCallback="(event) => onContainerButtonKeydown(event)">
                                <Button
                                    :label="clearLabel"
                                    @click="onClearButtonClick($event)"
                                    :class="cx('pcClearButton')"
                                    :unstyled="unstyled"
                                    @keydown="onContainerButtonKeydown"
                                    v-bind="clearButtonProps"
                                    :pt="ptm('pcClearButton')"
                                    data-pc-group-section="button"
                                />
                            </slot>
                        </slot>
                    </div>
                    <slot name="footer"></slot>
                </div>
            </transition>
        </Portal>
    </span>
</template>

<script setup>
import { cn } from '@openuxkit/utils';
import { absolutePosition, addStyle, find, findSingle, getAttribute, getFocusableElements, getIndex, getOuterWidth, isTouchDevice, relativePosition, setAttribute } from '@openuxkit/utils/dom';
import { isDate, isEmpty, isNotEmpty, localeComparator } from '@openuxkit/utils/object';
import { ZIndex } from '@openuxkit/utils/zindex';
import { runSetupHook, toPlatformDirective, useRootElement } from '@openvue/core/platform';
import { useComponent, useTemplateRefs } from '@openvue/core/usecomponent';
import { useInput } from '@openvue/core/useinput';
import { ConnectedOverlayScrollHandler, OverlayRegistry } from '@openvue/core/utils';
import CalendarIcon from '@openvue/icons/calendar';
import ChevronDownIcon from '@openvue/icons/chevrondown';
import ChevronLeftIcon from '@openvue/icons/chevronleft';
import ChevronRightIcon from '@openvue/icons/chevronright';
import ChevronUpIcon from '@openvue/icons/chevronup';
import TimesIcon from '@openvue/icons/times';
import Button from 'openvue/button';
import DatePickerStyle from 'openvue/datepicker/style';
import InputText from 'openvue/inputtext';
import OverlayEventBus from 'openvue/overlayeventbus';
import Portal from 'openvue/portal';
import Ripple from 'openvue/ripple';
import { computed, onBeforeUnmount, onMounted, onUpdated, reactive, toRefs, watch } from 'vue';
import { datePickerProps, datePickerEmits } from './BaseDatePicker.js';

defineOptions({ name: 'DatePicker', inheritAttrs: false, components: { InputText, Button, Portal, CalendarIcon, ChevronLeftIcon, ChevronRightIcon, ChevronUpIcon, ChevronDownIcon, TimesIcon } });

const props = defineProps(datePickerProps);
const $state = reactive({});
const emit = defineEmits(datePickerEmits);
const $base = useComponent({ name: 'DatePicker', props, state: $state, style: DatePickerStyle, provides: ['$pcDatePicker'] });
const { cx, ptm, ptmi, sx, isUnstyled, $id, $attrSelector, getPrimeVue, register, finishSetup } = $base;
const { formField, $filled, writeValue, $fluid } = useInput($base, props, emit, null);
Object.assign($state, {
    currentMonth: null,
    currentYear: null,
    currentHour: null,
    currentMinute: null,
    currentSecond: null,
    pm: null,
    focused: false,
    overlayVisible: false,
    currentView: props.view,
    query: null,
    queryMatches: false,
    queryOrientation: null,
    focusedDateIndex: 0,
    rawValue: null
});
const { currentMonth, currentYear, currentHour, currentMinute, currentSecond, pm, focused, overlayVisible, currentView, query, queryMatches, queryOrientation, focusedDateIndex, rawValue } = toRefs($state);
const $refs = useTemplateRefs(['container', 'clearIcon']);
const $el = useRootElement();
const $fields = {
    navigationState: undefined,
    timePickerChange: undefined,
    scrollHandler: undefined,
    outsideClickListener: undefined,
    resizeListener: undefined,
    matchMediaListener: undefined,
    matchMediaOrientationListener: undefined,
    overlay: undefined,
    input: undefined,
    previousButton: undefined,
    nextButton: undefined,
    timePickerTimer: undefined,
    preventFocus: undefined,
    typeUpdate: undefined,
    selectionStart: undefined,
    selectionEnd: undefined,
    mobileActive: undefined,
    responsiveStyleElement: undefined
};
const vRipple = toPlatformDirective(Ripple);

const viewDate = computed(() => {
    let propValue = $state.rawValue;

    if (propValue && Array.isArray(propValue)) {
        if (isRangeSelection()) {
            if (propValue.length === 0) {
                propValue = null;
            } else if (propValue.length === 1) {
                propValue = propValue[0];
            } else {
                const start = parseValueForComparison(propValue[0]);
                let lastVisibleMonth = new Date(start.getFullYear(), start.getMonth() + props.numberOfMonths, 1);

                if (!propValue[1] || propValue[1] < lastVisibleMonth) {
                    propValue = propValue[0];
                } else {
                    const end = parseValueForComparison(propValue[1]);

                    propValue = new Date(end.getFullYear(), end.getMonth() - props.numberOfMonths + 1, 1);
                }
            }
        } else if (isMultipleSelection()) {
            propValue = propValue[propValue.length - 1];
        }
    }

    if (propValue && typeof propValue !== 'string') {
        return propValue;
    } else {
        let today = new Date();

        if (props.maxDate && props.maxDate < today) {
            return props.maxDate;
        }

        if (props.minDate && props.minDate > today) {
            return props.minDate;
        }

        return today;
    }
});
const inputFieldValue = computed(() => {
    return formatValue($state.rawValue);
});
const months = computed(() => {
    let months = [];

    for (let i = 0; i < props.numberOfMonths; i++) {
        let month = $state.currentMonth + i;
        let year = $state.currentYear;

        if (month > 11) {
            month = (month % 11) - 1;
            year = year + 1;
        }

        let dates = [];
        let firstDay = getFirstDayOfMonthIndex(month, year);
        let daysLength = getDaysCountInMonth(month, year);
        let prevMonthDaysLength = getDaysCountInPrevMonth(month, year);
        let dayNo = 1;
        let today = new Date();
        let weekNumbers = [];
        let monthRows = Math.ceil((daysLength + firstDay) / 7);

        for (let i = 0; i < monthRows; i++) {
            let week = [];

            if (i == 0) {
                for (let j = prevMonthDaysLength - firstDay + 1; j <= prevMonthDaysLength; j++) {
                    let prev = getPreviousMonthAndYear(month, year);

                    week.push({
                        day: j,
                        month: prev.month,
                        year: prev.year,
                        otherMonth: true,
                        today: isToday(today, j, prev.month, prev.year),
                        selectable: isSelectable(j, prev.month, prev.year, true)
                    });
                }

                let remainingDaysLength = 7 - week.length;

                for (let j = 0; j < remainingDaysLength; j++) {
                    week.push({
                        day: dayNo,
                        month: month,
                        year: year,
                        today: isToday(today, dayNo, month, year),
                        selectable: isSelectable(dayNo, month, year, false)
                    });
                    dayNo++;
                }
            } else {
                for (let j = 0; j < 7; j++) {
                    if (dayNo > daysLength) {
                        let next = getNextMonthAndYear(month, year);

                        week.push({
                            day: dayNo - daysLength,
                            month: next.month,
                            year: next.year,
                            otherMonth: true,
                            today: isToday(today, dayNo - daysLength, next.month, next.year),
                            selectable: isSelectable(dayNo - daysLength, next.month, next.year, true)
                        });
                    } else {
                        week.push({
                            day: dayNo,
                            month: month,
                            year: year,
                            today: isToday(today, dayNo, month, year),
                            selectable: isSelectable(dayNo, month, year, false)
                        });
                    }

                    dayNo++;
                }
            }

            if (props.showWeek) {
                weekNumbers.push(getWeekNumber(new Date(week[0].year, week[0].month, week[0].day)));
            }

            dates.push(week);
        }

        months.push({
            month: month,
            year: year,
            dates: dates,
            weekNumbers: weekNumbers
        });
    }

    return months;
});
const weekDays = computed(() => {
    let weekDays = [];
    let dayIndex = getPrimeVue().config.locale.firstDayOfWeek;

    for (let i = 0; i < 7; i++) {
        weekDays.push(getPrimeVue().config.locale.dayNamesMin[dayIndex]);
        dayIndex = dayIndex == 6 ? 0 : ++dayIndex;
    }

    return weekDays;
});
const ticksTo1970 = computed(() => {
    return ((1970 - 1) * 365 + Math.floor(1970 / 4) - Math.floor(1970 / 100) + Math.floor(1970 / 400)) * 24 * 60 * 60 * 10000000;
});
const sundayIndex = computed(() => {
    return getPrimeVue().config.locale.firstDayOfWeek > 0 ? 7 - getPrimeVue().config.locale.firstDayOfWeek : 0;
});
const datePattern = computed(() => {
    return props.dateFormat || getPrimeVue().config.locale.dateFormat;
});
const monthPickerValues = computed(() => {
    let monthPickerValues = [];

    const isSelectableMonth = (baseMonth) => {
        if (props.minDate) {
            const minMonth = props.minDate.getMonth();
            const minYear = props.minDate.getFullYear();

            if ($state.currentYear < minYear || ($state.currentYear === minYear && baseMonth < minMonth)) {
                return false;
            }
        }

        if (props.maxDate) {
            const maxMonth = props.maxDate.getMonth();
            const maxYear = props.maxDate.getFullYear();

            if ($state.currentYear > maxYear || ($state.currentYear === maxYear && baseMonth > maxMonth)) {
                return false;
            }
        }

        return true;
    };

    for (let i = 0; i <= 11; i++) {
        monthPickerValues.push({
            value: getPrimeVue().config.locale.monthNamesShort[i],
            selectable: isSelectableMonth(i)
        });
    }

    return monthPickerValues;
});
const yearPickerValues = computed(() => {
    let yearPickerValues = [];
    let base = $state.currentYear - ($state.currentYear % 10);

    const isSelectableYear = (baseYear) => {
        if (props.minDate) {
            if (props.minDate.getFullYear() > baseYear) return false;
        }

        if (props.maxDate) {
            if (props.maxDate.getFullYear() < baseYear) return false;
        }

        return true;
    };

    for (let i = 0; i < 10; i++) {
        yearPickerValues.push({ value: base + i, selectable: isSelectableYear(base + i) });
    }

    return yearPickerValues;
});
const formattedCurrentHour = computed(() => {
    if ($state.currentHour == 0 && props.hourFormat == '12') {
        return $state.currentHour + 12;
    }

    return $state.currentHour < 10 ? '0' + $state.currentHour : $state.currentHour;
});
const formattedCurrentMinute = computed(() => {
    return $state.currentMinute < 10 ? '0' + $state.currentMinute : $state.currentMinute;
});
const formattedCurrentSecond = computed(() => {
    return $state.currentSecond < 10 ? '0' + $state.currentSecond : $state.currentSecond;
});
const formattedCurrentTime = computed(() => {
    let time = `${formattedCurrentHour.value}${props.timeSeparator}${formattedCurrentMinute.value}`;

    if (props.showSeconds) {
        time += `${props.timeSeparator}${formattedCurrentSecond.value}`;
    }

    if (props.hourFormat == '12') {
        time += ` ${$state.pm ? getPrimeVue().config.locale.pm : getPrimeVue().config.locale.am}`;
    }

    return time;
});
const todayLabel = computed(() => {
    return getPrimeVue().config.locale.today;
});
const clearLabel = computed(() => {
    return getPrimeVue().config.locale.clear;
});
const weekHeaderLabel = computed(() => {
    return getPrimeVue().config.locale.weekHeader;
});
const monthNames = computed(() => {
    return getPrimeVue().config.locale.monthNames;
});
const prevButtonAriaLabel = computed(() => {
    return getNavigatorAriaLabel(-1);
});
const nextButtonAriaLabel = computed(() => {
    return getNavigatorAriaLabel(1);
});
const switchViewButtonDisabled = computed(() => {
    return props.numberOfMonths > 1 || props.disabled;
});
const isClearIconVisible = computed(() => {
    return props.showClear && $state.rawValue != null && !props.disabled;
});
const panelId = computed(() => {
    return $id.value + '_panel';
});
const containerDataP = computed(() => {
    return cn({
        fluid: $fluid.value
    });
});
const panelDataP = computed(() => {
    return cn({
        inline: props.inline,
        ['portal-' + props.appendTo]: 'portal-' + props.appendTo
    });
});
const inputIconDataP = computed(() => {
    return cn({
        [props.size]: props.size
    });
});
const timePickerDataP = computed(() => {
    return cn({
        'time-only': props.timeOnly
    });
});
const hourIncrementCallbacks = computed(() => {
    return {
        mousedown: (event) => onTimePickerElementMouseDown(event, 0, 1),
        mouseup: (event) => onTimePickerElementMouseUp(event),
        mouseleave: () => onTimePickerElementMouseLeave(),
        keydown: (event) => onTimePickerElementKeyDown(event, 0, 1),
        keyup: (event) => onTimePickerElementKeyUp(event)
    };
});
const hourDecrementCallbacks = computed(() => {
    return {
        mousedown: (event) => onTimePickerElementMouseDown(event, 0, -1),
        mouseup: (event) => onTimePickerElementMouseUp(event),
        mouseleave: () => onTimePickerElementMouseLeave(),
        keydown: (event) => onTimePickerElementKeyDown(event, 0, -1),
        keyup: (event) => onTimePickerElementKeyUp(event)
    };
});
const minuteIncrementCallbacks = computed(() => {
    return {
        mousedown: (event) => onTimePickerElementMouseDown(event, 1, 1),
        mouseup: (event) => onTimePickerElementMouseUp(event),
        mouseleave: () => onTimePickerElementMouseLeave(),
        keydown: (event) => onTimePickerElementKeyDown(event, 1, 1),
        keyup: (event) => onTimePickerElementKeyUp(event)
    };
});
const minuteDecrementCallbacks = computed(() => {
    return {
        mousedown: (event) => onTimePickerElementMouseDown(event, 1, -1),
        mouseup: (event) => onTimePickerElementMouseUp(event),
        mouseleave: () => onTimePickerElementMouseLeave(),
        keydown: (event) => onTimePickerElementKeyDown(event, 1, -1),
        keyup: (event) => onTimePickerElementKeyUp(event)
    };
});
const secondIncrementCallbacks = computed(() => {
    return {
        mousedown: (event) => onTimePickerElementMouseDown(event, 2, 1),
        mouseup: (event) => onTimePickerElementMouseUp(event),
        mouseleave: () => onTimePickerElementMouseLeave(),
        keydown: (event) => onTimePickerElementKeyDown(event, 2, 1),
        keyup: (event) => onTimePickerElementKeyUp(event)
    };
});
const secondDecrementCallbacks = computed(() => {
    return {
        mousedown: (event) => onTimePickerElementMouseDown(event, 2, -1),
        mouseup: (event) => onTimePickerElementMouseUp(event),
        mouseleave: () => onTimePickerElementMouseLeave(),
        keydown: (event) => onTimePickerElementKeyDown(event, 2, -1),
        keyup: (event) => onTimePickerElementKeyUp(event)
    };
});

function isSelected(dateMeta) {
    if ($state.rawValue) {
        if (isSingleSelection()) {
            return isDateEquals(parseValueForComparison($state.rawValue), dateMeta);
        } else if (isMultipleSelection()) {
            let selected = false;

            for (let date of $state.rawValue) {
                selected = isDateEquals(parseValueForComparison(date), dateMeta);

                if (selected) {
                    break;
                }
            }

            return selected;
        } else if (isRangeSelection()) {
            const start = parseValueForComparison($state.rawValue[0]);

            if ($state.rawValue[1]) {
                const end = parseValueForComparison($state.rawValue[1]);

                return isDateEquals(start, dateMeta) || isDateEquals(end, dateMeta) || isDateBetween(start, end, dateMeta);
            } else {
                return isDateEquals(start, dateMeta);
            }
        }
    }

    return false;
}

function isMonthSelected(month) {
    if (isMultipleSelection()) {
        return $state.rawValue?.some((currentValue) => {
            const parsedDate = parseValueForComparison(currentValue);

            return parsedDate.getMonth() === month && parsedDate.getFullYear() === $state.currentYear;
        });
    } else if (isRangeSelection()) {
        const parsedStart = $state.rawValue?.[0] ? parseValueForComparison($state.rawValue[0]) : null;
        const parsedEnd = $state.rawValue?.[1] ? parseValueForComparison($state.rawValue[1]) : null;

        if (!parsedEnd) {
            return parsedStart?.getFullYear() === $state.currentYear && parsedStart?.getMonth() === month;
        } else {
            const currentDate = new Date($state.currentYear, month, 1);
            const startDate = new Date(parsedStart.getFullYear(), parsedStart.getMonth(), 1);
            const endDate = new Date(parsedEnd.getFullYear(), parsedEnd.getMonth(), 1);
            return currentDate >= startDate && currentDate <= endDate;
        }
    } else {
        return $state.rawValue?.getMonth() === month && $state.rawValue?.getFullYear() === $state.currentYear;
    }
}

function isYearSelected(year) {
    if (isMultipleSelection()) {
        return $state.rawValue?.some((currentValue) => {
            const parsedDate = parseValueForComparison(currentValue);

            return parsedDate.getFullYear() === year;
        });
    } else if (isRangeSelection()) {
        const parsedStart = $state.rawValue?.[0] ? parseValueForComparison($state.rawValue[0]) : null;
        const parsedEnd = $state.rawValue?.[1] ? parseValueForComparison($state.rawValue[1]) : null;

        const start = parsedStart ? parsedStart.getFullYear() : null;
        const end = parsedEnd ? parsedEnd.getFullYear() : null;

        return start === year || end === year || (start < year && end > year);
    } else {
        return $state.rawValue?.getFullYear() === year;
    }
}

function isDateEquals(value, dateMeta) {
    if (value) return value.getDate() === dateMeta.day && value.getMonth() === dateMeta.month && value.getFullYear() === dateMeta.year;
    else return false;
}

function isDateBetween(start, end, dateMeta) {
    let between = false;
    let parsedStart = parseValueForComparison(start);
    let parsedEnd = parseValueForComparison(end);

    if (parsedStart && parsedEnd) {
        let date = new Date(dateMeta.year, dateMeta.month, dateMeta.day);

        return parsedStart.getTime() <= date.getTime() && parsedEnd.getTime() >= date.getTime();
    }

    return between;
}

function getFirstDayOfMonthIndex(month, year) {
    let day = new Date();

    day.setDate(1);
    day.setMonth(month);
    day.setFullYear(year);

    let dayIndex = day.getDay() + sundayIndex.value;

    return dayIndex >= 7 ? dayIndex - 7 : dayIndex;
}

function getDaysCountInMonth(month, year) {
    return 32 - daylightSavingAdjust(new Date(year, month, 32)).getDate();
}

function getDaysCountInPrevMonth(month, year) {
    let prev = getPreviousMonthAndYear(month, year);

    return getDaysCountInMonth(prev.month, prev.year);
}

function getPreviousMonthAndYear(month, year) {
    let m, y;

    if (month === 0) {
        m = 11;
        y = year - 1;
    } else {
        m = month - 1;
        y = year;
    }

    return { month: m, year: y };
}

function getNextMonthAndYear(month, year) {
    let m, y;

    if (month === 11) {
        m = 0;
        y = year + 1;
    } else {
        m = month + 1;
        y = year;
    }

    return { month: m, year: y };
}

function daylightSavingAdjust(date) {
    if (!date) {
        return null;
    }

    date.setHours(date.getHours() > 12 ? date.getHours() + 2 : 0);

    return date;
}

function isToday(today, day, month, year) {
    return today.getDate() === day && today.getMonth() === month && today.getFullYear() === year;
}

function isSelectable(day, month, year, otherMonth) {
    let validMin = true;
    let validMax = true;
    let validDate = true;
    let validDay = true;

    if (otherMonth && !props.selectOtherMonths) {
        return false;
    }

    if (props.minDate) {
        if (props.minDate.getFullYear() > year) {
            validMin = false;
        } else if (props.minDate.getFullYear() === year) {
            if (props.minDate.getMonth() > month) {
                validMin = false;
            } else if (props.minDate.getMonth() === month) {
                if (props.minDate.getDate() > day) {
                    validMin = false;
                }
            }
        }
    }

    if (props.maxDate) {
        if (props.maxDate.getFullYear() < year) {
            validMax = false;
        } else if (props.maxDate.getFullYear() === year) {
            if (props.maxDate.getMonth() < month) {
                validMax = false;
            } else if (props.maxDate.getMonth() === month) {
                if (props.maxDate.getDate() < day) {
                    validMax = false;
                }
            }
        }
    }

    if (props.disabledDates) {
        validDate = !isDateDisabled(day, month, year);
    }

    if (props.disabledDays) {
        validDay = !isDayDisabled(day, month, year);
    }

    return validMin && validMax && validDate && validDay;
}

function onOverlayEnter(el) {
    const styles = !props.inline ? { position: 'absolute', top: '0' } : undefined;

    addStyle(el, styles);

    if (props.autoZIndex) {
        ZIndex.set('overlay', el, props.baseZIndex || getPrimeVue().config.zIndex.overlay);
    }

    // Issue: #7508
    $attrSelector && el.setAttribute($attrSelector, '');

    alignOverlay();

    OverlayRegistry.register(el, $el.value);
    emit('show');
}

function onOverlayEnterComplete() {
    bindOutsideClickListener();
    bindScrollListener();
    bindResizeListener();
}

function onOverlayAfterLeave(el) {
    if (props.autoZIndex) {
        ZIndex.clear(el);
    }
}

function onOverlayLeave(el) {
    $state.currentView = props.view;
    unbindOutsideClickListener();
    unbindScrollListener();
    unbindResizeListener();
    OverlayRegistry.unregister(el);
    emit('hide');

    $fields.overlay = null;
}

function onPrevButtonClick(event) {
    $fields.navigationState = { backward: true, button: true };
    navBackward(event);
}

function onNextButtonClick(event) {
    $fields.navigationState = { backward: false, button: true };
    navForward(event);
}

function navBackward(event) {
    event.preventDefault();

    if (!isEnabled()) {
        return;
    }

    if ($state.currentView === 'month') {
        decrementYear();
        emit('year-change', { month: $state.currentMonth, year: $state.currentYear });
    } else if ($state.currentView === 'year') {
        decrementDecade();
    } else {
        if (event.shiftKey) {
            decrementYear();
        } else {
            if ($state.currentMonth === 0) {
                $state.currentMonth = 11;
                decrementYear();
            } else {
                $state.currentMonth--;
            }

            emit('month-change', { month: $state.currentMonth + 1, year: $state.currentYear });
        }
    }
}

function navForward(event) {
    event.preventDefault();

    if (!isEnabled()) {
        return;
    }

    if ($state.currentView === 'month') {
        incrementYear();
        emit('year-change', { month: $state.currentMonth, year: $state.currentYear });
    } else if ($state.currentView === 'year') {
        incrementDecade();
    } else {
        if (event.shiftKey) {
            incrementYear();
        } else {
            if ($state.currentMonth === 11) {
                $state.currentMonth = 0;
                incrementYear();
            } else {
                $state.currentMonth++;
            }

            emit('month-change', { month: $state.currentMonth + 1, year: $state.currentYear });
        }
    }
}

function decrementYear() {
    $state.currentYear--;
}

function decrementDecade() {
    $state.currentYear = $state.currentYear - 10;
}

function incrementYear() {
    $state.currentYear++;
}

function incrementDecade() {
    $state.currentYear = $state.currentYear + 10;
}

function getNavigatorAriaLabel(direction) {
    const locale = getPrimeVue().config.locale;
    const isNext = direction > 0;
    let label, target;

    if ($state.currentView === 'year') {
        const decadeStart = $state.currentYear - ($state.currentYear % 10) + direction * 10;

        label = isNext ? locale.nextDecade : locale.prevDecade;
        target = `${decadeStart} - ${decadeStart + 9}`;
    } else if ($state.currentView === 'month') {
        label = isNext ? locale.nextYear : locale.prevYear;
        target = `${$state.currentYear + direction}`;
    } else {
        // when multiple months are displayed, the next button reveals the month after the last visible one
        const date = new Date($state.currentYear, $state.currentMonth + (isNext ? props.numberOfMonths : -1), 1);
        const monthName = monthNames.value?.[date.getMonth()];
        const year = date.getFullYear();

        label = isNext ? locale.nextMonth : locale.prevMonth;
        target = !monthName ? `${year}` : locale.showMonthAfterYear ? `${year} ${monthName}` : `${monthName} ${year}`;
    }

    return [label, target].filter(Boolean).join(', ');
}

function switchToMonthView(event) {
    $state.currentView = 'month';
    setTimeout(updateFocus, 0);
    event.preventDefault();
}

function switchToYearView(event) {
    $state.currentView = 'year';
    setTimeout(updateFocus, 0);
    event.preventDefault();
}

function isEnabled() {
    return !props.disabled && !props.readonly;
}

function updateCurrentTimeMeta(date) {
    let currentHour = date.getHours();

    if (props.hourFormat === '12') {
        $state.pm = currentHour > 11;

        if (currentHour >= 12) currentHour = currentHour == 12 ? 12 : currentHour - 12;
    }

    $state.currentHour = Math.floor(currentHour / props.stepHour) * props.stepHour;
    $state.currentMinute = Math.floor(date.getMinutes() / props.stepMinute) * props.stepMinute;
    $state.currentSecond = Math.floor(date.getSeconds() / props.stepSecond) * props.stepSecond;
}

function bindOutsideClickListener() {
    if (!$fields.outsideClickListener) {
        $fields.outsideClickListener = (event) => {
            if ($state.overlayVisible && isOutsideClicked(event) && !OverlayRegistry.isInside(event, $fields.overlay) && !OverlayRegistry.hasNestedOverlay($fields.overlay)) {
                $state.overlayVisible = false;
            }
        };

        document.addEventListener('mousedown', $fields.outsideClickListener);
    }
}

function unbindOutsideClickListener() {
    if ($fields.outsideClickListener) {
        document.removeEventListener('mousedown', $fields.outsideClickListener);
        $fields.outsideClickListener = null;
    }
}

function bindScrollListener() {
    if (!$fields.scrollHandler) {
        $fields.scrollHandler = new ConnectedOverlayScrollHandler($refs.container, () => {
            if ($state.overlayVisible) {
                $state.overlayVisible = false;
            }
        });
    }

    $fields.scrollHandler.bindScrollListener();
}

function unbindScrollListener() {
    if ($fields.scrollHandler) {
        $fields.scrollHandler.unbindScrollListener();
    }
}

function bindResizeListener() {
    if (!$fields.resizeListener) {
        $fields.resizeListener = () => {
            if ($state.overlayVisible && !isTouchDevice()) {
                $state.overlayVisible = false;
            }
        };

        window.addEventListener('resize', $fields.resizeListener);
    }
}

function unbindResizeListener() {
    if ($fields.resizeListener) {
        window.removeEventListener('resize', $fields.resizeListener);
        $fields.resizeListener = null;
    }
}

function bindMatchMediaListener() {
    if (!$fields.matchMediaListener) {
        const query = matchMedia(`(max-width: ${props.breakpoint})`);

        $state.query = query;
        $state.queryMatches = query.matches;

        $fields.matchMediaListener = () => {
            $state.queryMatches = query.matches;
            $fields.mobileActive = false;
        };

        $state.query.addEventListener('change', $fields.matchMediaListener);
    }
}

function unbindMatchMediaListener() {
    if ($fields.matchMediaListener) {
        $state.query.removeEventListener('change', $fields.matchMediaListener);
        $fields.matchMediaListener = null;
    }
}

function bindMatchMediaOrientationListener() {
    if (!$fields.matchMediaOrientationListener) {
        const query = matchMedia(`(orientation: portrait)`);

        $state.queryOrientation = query;

        $fields.matchMediaOrientationListener = () => {
            alignOverlay();
        };

        $state.queryOrientation.addEventListener('change', $fields.matchMediaOrientationListener);
    }
}

function unbindMatchMediaOrientationListener() {
    if ($fields.matchMediaOrientationListener) {
        $state.queryOrientation.removeEventListener('change', $fields.matchMediaOrientationListener);
        $state.queryOrientation = null;
        $fields.matchMediaOrientationListener = null;
    }
}

function isOutsideClicked(event) {
    const composedPath = event.composedPath();
    return !($el.value.isSameNode(event.target) || isNavIconClicked(event) || composedPath.includes($el.value) || composedPath.includes($fields.overlay));
}

function isNavIconClicked(event) {
    return (
        ($fields.previousButton && ($fields.previousButton.isSameNode(event.target) || $fields.previousButton.contains(event.target))) ||
        ($fields.nextButton && ($fields.nextButton.isSameNode(event.target) || $fields.nextButton.contains(event.target)))
    );
}

function alignOverlay() {
    if ($fields.overlay) {
        if (props.appendTo === 'self' || props.inline) {
            relativePosition($fields.overlay, $el.value);
        } else {
            if (props.view === 'date') {
                $fields.overlay.style.width = getOuterWidth($fields.overlay) + 'px';
                $fields.overlay.style.minWidth = getOuterWidth($el.value) + 'px';
            } else {
                $fields.overlay.style.width = getOuterWidth($el.value) + 'px';
            }

            absolutePosition($fields.overlay, $el.value);
        }
    }
}

function onButtonClick() {
    if (isEnabled()) {
        if (!$state.overlayVisible) {
            $fields.input.focus();
            $state.overlayVisible = true;
        } else {
            $state.overlayVisible = false;
        }
    }
}

function isDateDisabled(day, month, year) {
    if (props.disabledDates) {
        for (let disabledDate of props.disabledDates) {
            if (disabledDate.getFullYear() === year && disabledDate.getMonth() === month && disabledDate.getDate() === day) {
                return true;
            }
        }
    }

    return false;
}

function isDayDisabled(day, month, year) {
    if (props.disabledDays) {
        let weekday = new Date(year, month, day);
        let weekdayNumber = weekday.getDay();

        return props.disabledDays.indexOf(weekdayNumber) !== -1;
    }

    return false;
}

function onMonthDropdownChange(value) {
    $state.currentMonth = parseInt(value);
    emit('month-change', { month: $state.currentMonth + 1, year: $state.currentYear });
}

function onYearDropdownChange(value) {
    $state.currentYear = parseInt(value);
    emit('year-change', { month: $state.currentMonth, year: $state.currentYear });
}

function onDateSelect(event, dateMeta) {
    if (props.disabled || !dateMeta.selectable) {
        return;
    }

    find($fields.overlay, 'table td span:not([data-p-disabled="true"])').forEach((cell) => (cell.tabIndex = -1));

    if (event) {
        event.currentTarget.focus();
    }

    if (isMultipleSelection() && isSelected(dateMeta)) {
        let newValue = $state.rawValue.filter((date) => !isDateEquals(parseValueForComparison(date), dateMeta));

        updateModel(newValue);
    } else {
        if (shouldSelectDate(dateMeta)) {
            if (dateMeta.otherMonth) {
                $state.currentMonth = dateMeta.month;
                $state.currentYear = dateMeta.year;
                selectDate(dateMeta);
            } else {
                selectDate(dateMeta);
            }
        }
    }

    if (isSingleSelection() && (!props.showTime || props.hideOnDateTimeSelect)) {
        if ($fields.input) {
            $fields.input.focus();
        }

        setTimeout(() => {
            $state.overlayVisible = false;
        }, 150);
    }
}

function selectDate(dateMeta) {
    let date = new Date(dateMeta.year, dateMeta.month, dateMeta.day);

    if (props.showTime) {
        props.hourFormat === '12' && $state.currentHour !== 12 && $state.pm ? date.setHours($state.currentHour + 12) : date.setHours($state.currentHour);

        date.setMinutes($state.currentMinute);
        date.setSeconds(props.showSeconds ? $state.currentSecond : 0);
    }

    if (props.minDate && props.minDate > date) {
        date = props.minDate;
        $state.currentHour = date.getHours();
        $state.currentMinute = date.getMinutes();
        $state.currentSecond = date.getSeconds();
    }

    if (props.maxDate && props.maxDate < date) {
        date = props.maxDate;
        $state.currentHour = date.getHours();
        $state.currentMinute = date.getMinutes();
        $state.currentSecond = date.getSeconds();
    }

    let modelVal = null;

    if (isSingleSelection()) {
        modelVal = date;
    } else if (isMultipleSelection()) {
        modelVal = $state.rawValue ? [...$state.rawValue, date] : [date];
    } else if (isRangeSelection()) {
        if ($state.rawValue && $state.rawValue.length) {
            let startDate = parseValueForComparison($state.rawValue[0]);
            let endDate = $state.rawValue[1];
            if (!endDate && date.getTime() >= startDate.getTime()) {
                endDate = date;
                $state.focusedDateIndex = 1;
            } else {
                startDate = date;
                endDate = null;
                $state.focusedDateIndex = 0;
            }
            modelVal = [startDate, endDate];
        } else {
            modelVal = [date, null];
            $state.focusedDateIndex = 0;
        }
    }

    if (modelVal !== null) {
        updateModel(modelVal);
    }

    if (isRangeSelection() && props.hideOnRangeSelection && modelVal[1] !== null) {
        setTimeout(() => {
            $state.overlayVisible = false;
        }, 150);
    }

    emit('date-select', date);
}

function updateModel(value) {
    $state.rawValue = value;

    if (props.updateModelType === 'date') {
        if (isSingleSelection()) {
            writeValue(value);
        } else {
            let stringArrValue = null;

            if (Array.isArray(value)) {
                stringArrValue = value.map((date) => parseValueForComparison(date));
            }

            writeValue(stringArrValue);
        }
    } else if (props.updateModelType == 'string') {
        if (isSingleSelection()) {
            writeValue(formatDateTime(value));
        } else if (isMultipleSelection()) {
            let stringArrValue = null;

            if (Array.isArray(value)) {
                stringArrValue = value.map((date) => formatDateTime(date));
            }

            writeValue(stringArrValue);
        } else if (isRangeSelection()) {
            let stringArrValue = null;

            if (Array.isArray(value)) {
                stringArrValue = value.map((date) => {
                    if (date === null || date === undefined) {
                        return null;
                    }
                    return typeof date === 'string' ? date : formatDateTime(date);
                });
            }

            writeValue(stringArrValue);
        }
    }
}

function shouldSelectDate() {
    if (isMultipleSelection()) return props.maxDateCount != null ? props.maxDateCount > ($state.rawValue ? $state.rawValue.length : 0) : true;
    else return true;
}

function isSingleSelection() {
    return props.selectionMode === 'single';
}

function isRangeSelection() {
    return props.selectionMode === 'range';
}

function isMultipleSelection() {
    return props.selectionMode === 'multiple';
}

function formatValue(value) {
    if (typeof value === 'string') {
        return props.dateFormat ? (isNaN(new Date(value)) ? value : formatDate(new Date(value), props.dateFormat)) : value;
    }

    let formattedValue = '';

    if (value) {
        try {
            if (isSingleSelection()) {
                formattedValue = formatDateTime(value);
            } else if (isMultipleSelection()) {
                for (let i = 0; i < value.length; i++) {
                    let dateAsString = typeof value[i] === 'string' ? formatDateTime(parseValueForComparison(value[i])) : formatDateTime(value[i]);

                    formattedValue += dateAsString;

                    if (i !== value.length - 1) {
                        formattedValue += ', ';
                    }
                }
            } else if (isRangeSelection()) {
                if (value && value.length) {
                    let startDate = parseValueForComparison(value[0]);
                    let endDate = parseValueForComparison(value[1]);

                    formattedValue = formatDateTime(startDate);

                    if (endDate) {
                        formattedValue += ' - ' + formatDateTime(endDate);
                    }
                }
            }
        } catch (err) {
            formattedValue = value;
        }
    }

    return formattedValue;
}

function formatDateTime(date) {
    let formattedValue = null;

    if (isDate(date) && isNotEmpty(date)) {
        if (props.timeOnly) {
            formattedValue = formatTime(date);
        } else {
            formattedValue = formatDate(date, datePattern.value);

            if (props.showTime) {
                formattedValue += ' ' + formatTime(date);
            }
        }
    } else if (props.updateModelType === 'string') {
        formattedValue = date;
    }

    return formattedValue;
}

function formatDate(date, format) {
    if (!date) {
        return '';
    }

    let iFormat;

    const lookAhead = (match) => {
            const matches = iFormat + 1 < format.length && format.charAt(iFormat + 1) === match;

            if (matches) {
                iFormat++;
            }

            return matches;
        },
        formatNumber = (match, value, len) => {
            let num = '' + value;

            if (lookAhead(match)) {
                while (num.length < len) {
                    num = '0' + num;
                }
            }

            return num;
        },
        formatName = (match, value, shortNames, longNames) => {
            return lookAhead(match) ? longNames[value] : shortNames[value];
        };

    let output = '';
    let literal = false;

    if (date) {
        for (iFormat = 0; iFormat < format.length; iFormat++) {
            if (literal) {
                if (format.charAt(iFormat) === "'" && !lookAhead("'")) {
                    literal = false;
                } else {
                    output += format.charAt(iFormat);
                }
            } else {
                switch (format.charAt(iFormat)) {
                    case 'd':
                        output += formatNumber('d', date.getDate(), 2);
                        break;
                    case 'D':
                        output += formatName('D', date.getDay(), getPrimeVue().config.locale.dayNamesShort, getPrimeVue().config.locale.dayNames);
                        break;
                    case 'o':
                        output += formatNumber('o', Math.round((new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime() - new Date(date.getFullYear(), 0, 0).getTime()) / 86400000), 3);
                        break;
                    case 'm':
                        output += formatNumber('m', date.getMonth() + 1, 2);
                        break;
                    case 'M':
                        output += formatName('M', date.getMonth(), getPrimeVue().config.locale.monthNamesShort, getPrimeVue().config.locale.monthNames);
                        break;
                    case 'y':
                        output += lookAhead('y') ? date.getFullYear() : (date.getFullYear() % 100 < 10 ? '0' : '') + (date.getFullYear() % 100);
                        break;
                    case '@':
                        output += date.getTime();
                        break;
                    case '!':
                        output += date.getTime() * 10000 + ticksTo1970.value;
                        break;
                    case "'":
                        if (lookAhead("'")) {
                            output += "'";
                        } else {
                            literal = true;
                        }

                        break;
                    default:
                        output += format.charAt(iFormat);
                }
            }
        }
    }

    return output;
}

function formatTime(date) {
    if (!date) {
        return '';
    }

    let output = '';
    let hours = date.getHours();
    let minutes = date.getMinutes();
    let seconds = date.getSeconds();

    if (props.hourFormat === '12' && hours > 11 && hours !== 12) {
        hours -= 12;
    }

    if (props.hourFormat === '12') {
        output += hours === 0 ? 12 : hours < 10 ? '0' + hours : hours;
    } else {
        output += hours < 10 ? '0' + hours : hours;
    }

    output += ':';
    output += minutes < 10 ? '0' + minutes : minutes;

    if (props.showSeconds) {
        output += ':';
        output += seconds < 10 ? '0' + seconds : seconds;
    }

    if (props.hourFormat === '12') {
        output += date.getHours() > 11 ? ` ${getPrimeVue().config.locale.pm}` : ` ${getPrimeVue().config.locale.am}`;
    }

    return output;
}

function onTodayButtonClick(event) {
    let date = new Date();
    let dateMeta = {
        day: date.getDate(),
        month: date.getMonth(),
        year: date.getFullYear(),
        otherMonth: date.getMonth() !== $state.currentMonth || date.getFullYear() !== $state.currentYear,
        today: true,
        selectable: true
    };

    onDateSelect(null, dateMeta);
    emit('today-click', date);
    event.preventDefault();
}

function onClearButtonClick(event) {
    updateModel(null);
    $state.overlayVisible = false;
    emit('clear-click', event);
    event.preventDefault();
}

function onTimePickerElementMouseDown(event, type, direction) {
    if (isEnabled()) {
        repeat(event, null, type, direction);
        event.preventDefault();
    }
}

function onTimePickerElementMouseUp(event) {
    if (isEnabled()) {
        clearTimePickerTimer();
        updateModelTime();
        event.preventDefault();
    }
}

function onTimePickerElementMouseLeave() {
    clearTimePickerTimer();
}

function onTimePickerElementKeyDown(event, type, direction) {
    switch (event.code) {
        case 'Enter':
        case 'NumpadEnter':
        case 'Space':
            if (isEnabled()) {
                repeat(event, null, type, direction);
                event.preventDefault();
            }
            break;
    }
}

function onTimePickerElementKeyUp(event) {
    switch (event.code) {
        case 'Enter':
        case 'NumpadEnter':
        case 'Space':
            if (isEnabled()) {
                clearTimePickerTimer();
                updateModelTime();
                event.preventDefault();
            }
            break;
    }
}

function repeat(event, interval, type, direction) {
    let i = interval || 500;

    clearTimePickerTimer();
    $fields.timePickerTimer = setTimeout(() => {
        repeat(event, 100, type, direction);
    }, i);

    switch (type) {
        case 0:
            if (direction === 1) incrementHour(event);
            else decrementHour(event);
            break;

        case 1:
            if (direction === 1) incrementMinute(event);
            else decrementMinute(event);
            break;

        case 2:
            if (direction === 1) incrementSecond(event);
            else decrementSecond(event);
            break;
    }
}

function convertTo24Hour(hours, pm) {
    if (props.hourFormat == '12') {
        if (hours === 12) {
            return pm ? 12 : 0;
        } else {
            return pm ? hours + 12 : hours;
        }
    }

    return hours;
}

function validateTime(hour, minute, second, pm) {
    let value = viewDate.value;
    const convertedHour = convertTo24Hour(hour, pm);

    if (isRangeSelection()) {
        value = $state.rawValue ? $state.rawValue[1] || $state.rawValue[0] : value;
    }

    if (isMultipleSelection()) {
        value = $state.rawValue ? $state.rawValue[$state.rawValue.length - 1] : value;
    }

    const valueDateString = value ? value.toDateString() : null;

    if (props.minDate && valueDateString && props.minDate.toDateString() === valueDateString) {
        if (props.minDate.getHours() > convertedHour) {
            return false;
        }

        if (props.minDate.getHours() === convertedHour) {
            if (props.minDate.getMinutes() > minute) {
                return false;
            }

            if (props.minDate.getMinutes() === minute) {
                if (props.minDate.getSeconds() > second) {
                    return false;
                }
            }
        }
    }

    if (props.maxDate && valueDateString && props.maxDate.toDateString() === valueDateString) {
        if (props.maxDate.getHours() < convertedHour) {
            return false;
        }

        if (props.maxDate.getHours() === convertedHour) {
            if (props.maxDate.getMinutes() < minute) {
                return false;
            }

            if (props.maxDate.getMinutes() === minute) {
                if (props.maxDate.getSeconds() < second) {
                    return false;
                }
            }
        }
    }

    return true;
}

function incrementHour(event) {
    let prevHour = $state.currentHour;
    let newHour = $state.currentHour + Number(props.stepHour);
    let newPM = $state.pm;

    if (props.hourFormat == '24') newHour = newHour >= 24 ? newHour - 24 : newHour;
    else if (props.hourFormat == '12') {
        // Before the AM/PM break, now after
        if (prevHour < 12 && newHour > 11) {
            newPM = !$state.pm;
        }

        newHour = newHour >= 13 ? newHour - 12 : newHour;
    }

    if (validateTime(newHour, $state.currentMinute, $state.currentSecond, newPM)) {
        $state.currentHour = newHour;
        $state.pm = newPM;
    }

    event.preventDefault();
}

function decrementHour(event) {
    let newHour = $state.currentHour - props.stepHour;
    let newPM = $state.pm;

    if (props.hourFormat == '24') newHour = newHour < 0 ? 24 + newHour : newHour;
    else if (props.hourFormat == '12') {
        // If we were at noon/midnight, then switch
        if ($state.currentHour === 12) {
            newPM = !$state.pm;
        }

        newHour = newHour <= 0 ? 12 + newHour : newHour;
    }

    if (validateTime(newHour, $state.currentMinute, $state.currentSecond, newPM)) {
        $state.currentHour = newHour;
        $state.pm = newPM;
    }

    event.preventDefault();
}

function incrementMinute(event) {
    let newMinute = $state.currentMinute + Number(props.stepMinute);

    if (validateTime($state.currentHour, newMinute, $state.currentSecond, $state.pm)) {
        $state.currentMinute = newMinute > 59 ? newMinute - 60 : newMinute;
    }

    event.preventDefault();
}

function decrementMinute(event) {
    let newMinute = $state.currentMinute - props.stepMinute;

    newMinute = newMinute < 0 ? 60 + newMinute : newMinute;

    if (validateTime($state.currentHour, newMinute, $state.currentSecond, $state.pm)) {
        $state.currentMinute = newMinute;
    }

    event.preventDefault();
}

function incrementSecond(event) {
    let newSecond = $state.currentSecond + Number(props.stepSecond);

    if (validateTime($state.currentHour, $state.currentMinute, newSecond, $state.pm)) {
        $state.currentSecond = newSecond > 59 ? newSecond - 60 : newSecond;
    }

    event.preventDefault();
}

function decrementSecond(event) {
    let newSecond = $state.currentSecond - props.stepSecond;

    newSecond = newSecond < 0 ? 60 + newSecond : newSecond;

    if (validateTime($state.currentHour, $state.currentMinute, newSecond, $state.pm)) {
        $state.currentSecond = newSecond;
    }

    event.preventDefault();
}

function updateModelTime() {
    $fields.timePickerChange = true;
    let value = viewDate.value;

    if (isRangeSelection()) {
        value = $state.rawValue ? $state.rawValue[$state.focusedDateIndex] || $state.rawValue[0] : value;
    }

    if (isMultipleSelection()) {
        value = $state.rawValue ? $state.rawValue[$state.rawValue.length - 1] : value;
    }

    value = value ? new Date(value.getTime()) : new Date();

    if (props.hourFormat == '12') {
        if ($state.currentHour === 12) value.setHours($state.pm ? 12 : 0);
        else value.setHours($state.pm ? $state.currentHour + 12 : $state.currentHour);
    } else {
        value.setHours($state.currentHour);
    }

    value.setMinutes($state.currentMinute);
    value.setSeconds($state.currentSecond);

    if (isRangeSelection()) {
        if ($state.rawValue && $state.focusedDateIndex === 1 && $state.rawValue[1]) {
            value = [$state.rawValue[0], value];
        } else if ($state.rawValue && $state.focusedDateIndex === 0) {
            value = [value, $state.rawValue[1]];
        } else {
            value = [value, null];
        }
    }

    if (isMultipleSelection()) {
        value = $state.rawValue ? [...$state.rawValue.slice(0, -1), value] : [value];
    }

    updateModel(value);
    emit('date-select', value);
    setTimeout(() => ($fields.timePickerChange = false), 0);
}

function toggleAMPM(event) {
    const validHour = validateTime($state.currentHour, $state.currentMinute, $state.currentSecond, !$state.pm);

    if (!validHour && (props.maxDate || props.minDate)) return;

    $state.pm = !$state.pm;
    updateModelTime();
    event.preventDefault();
}

function clearTimePickerTimer() {
    if ($fields.timePickerTimer) {
        clearInterval($fields.timePickerTimer);
    }
}

function onMonthSelect(event, { month, index }) {
    if (props.view === 'month') {
        onDateSelect(event, { year: $state.currentYear, month: index, day: 1, selectable: true });
    } else {
        $state.currentMonth = index;
        $state.currentView = 'date';
        emit('month-change', { month: $state.currentMonth + 1, year: $state.currentYear });
    }

    setTimeout(updateFocus, 0);
}

function onYearSelect(event, year) {
    if (props.view === 'year') {
        onDateSelect(event, { year: year.value, month: 0, day: 1, selectable: true });
    } else {
        $state.currentYear = year.value;
        $state.currentView = 'month';
        emit('year-change', { month: $state.currentMonth, year: $state.currentYear });
    }

    setTimeout(updateFocus, 0);
}

function updateCurrentMetaData() {
    const localViewDate = viewDate.value;

    $state.currentMonth = localViewDate.getMonth();
    $state.currentYear = localViewDate.getFullYear();

    if (props.showTime || props.timeOnly) {
        let timeDate = localViewDate;

        if (isRangeSelection() && $state.rawValue && $state.rawValue[$state.focusedDateIndex]) {
            timeDate = $state.rawValue[$state.focusedDateIndex];
        }

        updateCurrentTimeMeta(timeDate);
    }
}

function isValidSelection(value) {
    if (value == null) {
        return true;
    }

    let isValid = true;

    if (isSingleSelection()) {
        if (!isSelectable(value.getDate(), value.getMonth(), value.getFullYear(), false)) {
            isValid = false;
        }
    } else if (value.every((v) => isSelectable(v.getDate(), v.getMonth(), v.getFullYear(), false))) {
        if (isRangeSelection()) {
            isValid = value.length > 1 && value[1] >= value[0];
        }
    }

    return isValid;
}

function parseValue(text) {
    if (!text || text.trim().length === 0) {
        return null;
    }

    let value;

    if (isSingleSelection()) {
        value = parseDateTime(text);
    } else if (isMultipleSelection()) {
        let tokens = text.split(',');

        value = [];

        for (let token of tokens) {
            value.push(parseDateTime(token.trim()));
        }
    } else if (isRangeSelection()) {
        let tokens = text.split(' - ');

        value = [];

        for (let i = 0; i < tokens.length; i++) {
            value[i] = parseDateTime(tokens[i].trim());
        }
    }

    return value;
}

function safeParse(value) {
    try {
        return parseValue(value);
    } catch (e) {
        const date = new Date(value);

        return !isNaN(date.getTime()) ? (isSingleSelection() ? date : [date]) : null;
    }
}

function parseValueForComparison(value) {
    if (typeof value === 'string') {
        const parsedValue = parseValue(value);

        return isSingleSelection() ? parsedValue : parsedValue[0];
    }

    return value;
}

function parseDateTime(text) {
    let date;
    const amLabel = getPrimeVue().config.locale.am;
    const pmLabel = getPrimeVue().config.locale.pm;
    const ampmPattern = `${amLabel}|${pmLabel}|am|pm`;
    let parts = text.match(new RegExp(`(?:(.+?) )?(\\d{2}:\\d{2}(?::\\d{2})?)(?:\\s+(${ampmPattern}))?`, 'i'));

    if (props.timeOnly) {
        date = new Date();
        populateTime(date, parts[2], parts[3]);
    } else {
        const dateFormat = datePattern.value;

        if (props.showTime) {
            date = parseDate(parts[1], dateFormat);
            populateTime(date, parts[2], parts[3]);
        } else {
            date = parseDate(text, dateFormat);
        }
    }

    return date;
}

function populateTime(value, timeString, ampm) {
    if (props.hourFormat == '12') {
        if (!ampm) {
            throw 'Invalid Time';
        }

        $state.pm = ampm.toLowerCase() === getPrimeVue().config.locale.pm.toLowerCase() || ampm.toLowerCase() === 'pm';
    }

    let time = parseTime(timeString);

    value.setHours(time.hour);
    value.setMinutes(time.minute);
    value.setSeconds(time.second);
}

function parseTime(value) {
    let tokens = value.split(':');
    let validTokenLength = props.showSeconds ? 3 : 2;
    let regex = /^[0-9][0-9]$/;

    if (tokens.length !== validTokenLength || !tokens[0].match(regex) || !tokens[1].match(regex) || (props.showSeconds && !tokens[2].match(regex))) {
        throw 'Invalid time';
    }

    let h = parseInt(tokens[0]);
    let m = parseInt(tokens[1]);
    let s = props.showSeconds ? parseInt(tokens[2]) : null;

    if (isNaN(h) || isNaN(m) || h > 23 || m > 59 || (props.hourFormat == '12' && h > 12) || (props.showSeconds && (isNaN(s) || s > 59))) {
        throw 'Invalid time';
    } else {
        if (props.hourFormat == '12' && h !== 12 && $state.pm) {
            h += 12;
        } else if (props.hourFormat == '12' && h == 12 && !$state.pm) {
            h = 0;
        }

        return { hour: h, minute: m, second: s };
    }
}

function parseDate(value, format) {
    if (format == null || value == null) {
        throw 'Invalid arguments';
    }

    value = typeof value === 'object' ? value.toString() : value + '';

    if (value === '') {
        return null;
    }

    let iFormat,
        dim,
        extra,
        iValue = 0,
        shortYearCutoff = typeof props.shortYearCutoff !== 'string' ? props.shortYearCutoff : (new Date().getFullYear() % 100) + parseInt(props.shortYearCutoff, 10),
        year = -1,
        month = -1,
        day = -1,
        doy = -1,
        literal = false,
        date,
        lookAhead = (match) => {
            let matches = iFormat + 1 < format.length && format.charAt(iFormat + 1) === match;

            if (matches) {
                iFormat++;
            }

            return matches;
        },
        getNumber = (match) => {
            let isDoubled = lookAhead(match),
                size = match === '@' ? 14 : match === '!' ? 20 : match === 'y' && isDoubled ? 4 : match === 'o' ? 3 : 2,
                minSize = match === 'y' ? size : 1,
                digits = new RegExp('^\\d{' + minSize + ',' + size + '}'),
                num = value.substring(iValue).match(digits);

            if (!num) {
                throw 'Missing number at position ' + iValue;
            }

            iValue += num[0].length;

            return parseInt(num[0], 10);
        },
        getName = (match, shortNames, longNames) => {
            let index = -1;
            let arr = lookAhead(match) ? longNames : shortNames;
            let names = [];

            for (let i = 0; i < arr.length; i++) {
                names.push([i, arr[i]]);
            }

            names.sort((a, b) => {
                return -(a[1].length - b[1].length);
            });

            for (let i = 0; i < names.length; i++) {
                let name = names[i][1];

                if (value.substr(iValue, name.length).toLowerCase() === name.toLowerCase()) {
                    index = names[i][0];
                    iValue += name.length;
                    break;
                }
            }

            if (index !== -1) {
                return index + 1;
            } else {
                throw 'Unknown name at position ' + iValue;
            }
        },
        checkLiteral = () => {
            if (value.charAt(iValue) !== format.charAt(iFormat)) {
                throw 'Unexpected literal at position ' + iValue;
            }

            iValue++;
        };

    if ($state.currentView === 'month') {
        day = 1;
    }

    if ($state.currentView === 'year') {
        day = 1;
        month = 1;
    }

    for (iFormat = 0; iFormat < format.length; iFormat++) {
        if (literal) {
            if (format.charAt(iFormat) === "'" && !lookAhead("'")) {
                literal = false;
            } else {
                checkLiteral();
            }
        } else {
            switch (format.charAt(iFormat)) {
                case 'd':
                    day = getNumber('d');
                    break;
                case 'D':
                    getName('D', getPrimeVue().config.locale.dayNamesShort, getPrimeVue().config.locale.dayNames);
                    break;
                case 'o':
                    doy = getNumber('o');
                    break;
                case 'm':
                    month = getNumber('m');
                    break;
                case 'M':
                    month = getName('M', getPrimeVue().config.locale.monthNamesShort, getPrimeVue().config.locale.monthNames);
                    break;
                case 'y':
                    year = getNumber('y');
                    break;
                case '@':
                    date = new Date(getNumber('@'));
                    year = date.getFullYear();
                    month = date.getMonth() + 1;
                    day = date.getDate();
                    break;
                case '!':
                    date = new Date((getNumber('!') - ticksTo1970.value) / 10000);
                    year = date.getFullYear();
                    month = date.getMonth() + 1;
                    day = date.getDate();
                    break;
                case "'":
                    if (lookAhead("'")) {
                        checkLiteral();
                    } else {
                        literal = true;
                    }

                    break;
                default:
                    checkLiteral();
            }
        }
    }

    if (iValue < value.length) {
        extra = value.substr(iValue);

        if (!/^\s+/.test(extra)) {
            throw 'Extra/unparsed characters found in date: ' + extra;
        }
    }

    if (year === -1) {
        year = new Date().getFullYear();
    } else if (year < 100) {
        year += new Date().getFullYear() - (new Date().getFullYear() % 100) + (year <= shortYearCutoff ? 0 : -100);
    }

    if (doy > -1) {
        month = 1;
        day = doy;

        do {
            dim = getDaysCountInMonth(month - 1, year);

            if (day <= dim) {
                break;
            }

            month++;
            day -= dim;
            // eslint-disable-next-line
        } while (true);
    }

    date = daylightSavingAdjust(new Date(year, month - 1, day));

    if (date.getFullYear() !== year || date.getMonth() + 1 !== month || date.getDate() !== day) {
        throw 'Invalid date'; // E.g. 31/02/00
    }

    return date;
}

function getWeekNumber(date) {
    let checkDate = new Date(date.getTime());

    checkDate.setDate(checkDate.getDate() + 4 - (checkDate.getDay() || 7));
    let time = checkDate.getTime();

    checkDate.setMonth(0);
    checkDate.setDate(1);

    return Math.floor(Math.round((time - checkDate.getTime()) / 86400000) / 7) + 1;
}

function onDateCellKeydown(event, date, groupIndex) {
    event.preventDefault();
    const cellContent = event.currentTarget;
    const cell = cellContent.parentElement;

    const cellIndex = getIndex(cell);

    switch (event.code) {
        case 'ArrowDown': {
            cellContent.tabIndex = '-1';

            let nextRow = cell.parentElement.nextElementSibling;

            if (nextRow) {
                let tableRowIndex = getIndex(cell.parentElement);
                const tableRows = Array.from(cell.parentElement.parentElement.children);
                const nextTableRows = tableRows.slice(tableRowIndex + 1);

                let hasNextFocusableDate = nextTableRows.find((el) => {
                    let focusCell = el.children[cellIndex].children[0];

                    return !getAttribute(focusCell, 'data-p-disabled');
                });

                if (hasNextFocusableDate) {
                    let focusCell = hasNextFocusableDate.children[cellIndex].children[0];

                    focusCell.tabIndex = '0';
                    focusCell.focus();
                } else {
                    $fields.navigationState = { backward: false };
                    navForward(event);
                }
            } else {
                $fields.navigationState = { backward: false };
                navForward(event);
            }

            event.preventDefault();
            break;
        }

        case 'ArrowUp': {
            cellContent.tabIndex = '-1';

            if (event.altKey) {
                $state.overlayVisible = false;
                $state.focused = true;
            } else {
                let prevRow = cell.parentElement.previousElementSibling;

                if (prevRow) {
                    let tableRowIndex = getIndex(cell.parentElement);
                    const tableRows = Array.from(cell.parentElement.parentElement.children);
                    const prevTableRows = tableRows.slice(0, tableRowIndex).reverse();

                    let hasNextFocusableDate = prevTableRows.find((el) => {
                        let focusCell = el.children[cellIndex].children[0];

                        return !getAttribute(focusCell, 'data-p-disabled');
                    });

                    if (hasNextFocusableDate) {
                        let focusCell = hasNextFocusableDate.children[cellIndex].children[0];

                        focusCell.tabIndex = '0';
                        focusCell.focus();
                    } else {
                        $fields.navigationState = { backward: true };
                        navBackward(event);
                    }
                } else {
                    $fields.navigationState = { backward: true };
                    navBackward(event);
                }
            }

            event.preventDefault();
            break;
        }

        case 'ArrowLeft': {
            cellContent.tabIndex = '-1';
            let prevCell = cell.previousElementSibling;

            if (prevCell) {
                const cells = Array.from(cell.parentElement.children);
                const prevCells = cells.slice(0, cellIndex).reverse();

                let hasNextFocusableDate = prevCells.find((el) => {
                    let focusCell = el.children[0];

                    return !getAttribute(focusCell, 'data-p-disabled');
                });

                if (hasNextFocusableDate) {
                    let focusCell = hasNextFocusableDate.children[0];

                    focusCell.tabIndex = '0';
                    focusCell.focus();
                } else {
                    navigateToMonth(event, true, groupIndex);
                }
            } else {
                navigateToMonth(event, true, groupIndex);
            }

            event.preventDefault();
            break;
        }

        case 'ArrowRight': {
            cellContent.tabIndex = '-1';
            let nextCell = cell.nextElementSibling;

            if (nextCell) {
                const cells = Array.from(cell.parentElement.children);
                const nextCells = cells.slice(cellIndex + 1);
                let hasNextFocusableDate = nextCells.find((el) => {
                    let focusCell = el.children[0];

                    return !getAttribute(focusCell, 'data-p-disabled');
                });

                if (hasNextFocusableDate) {
                    let focusCell = hasNextFocusableDate.children[0];

                    focusCell.tabIndex = '0';
                    focusCell.focus();
                } else {
                    navigateToMonth(event, false, groupIndex);
                }
            } else {
                navigateToMonth(event, false, groupIndex);
            }

            event.preventDefault();
            break;
        }

        case 'Enter':
        case 'NumpadEnter':

        case 'Space': {
            onDateSelect(event, date);
            event.preventDefault();
            break;
        }

        case 'Escape': {
            $state.overlayVisible = false;
            event.preventDefault();
            break;
        }

        case 'Tab': {
            if (!props.inline) {
                trapFocus(event);
            }

            break;
        }

        case 'Home': {
            cellContent.tabIndex = '-1';
            let currentRow = cell.parentElement;
            let focusCell = currentRow.children[0].children[0];

            if (getAttribute(focusCell, 'data-p-disabled')) {
                navigateToMonth(event, true, groupIndex);
            } else {
                focusCell.tabIndex = '0';
                focusCell.focus();
            }

            event.preventDefault();
            break;
        }

        case 'End': {
            cellContent.tabIndex = '-1';
            let currentRow = cell.parentElement;
            let focusCell = currentRow.children[currentRow.children.length - 1].children[0];

            if (getAttribute(focusCell, 'data-p-disabled')) {
                navigateToMonth(event, false, groupIndex);
            } else {
                focusCell.tabIndex = '0';
                focusCell.focus();
            }

            event.preventDefault();
            break;
        }

        case 'PageUp': {
            cellContent.tabIndex = '-1';
            if (event.shiftKey) {
                $fields.navigationState = { backward: true };
                navBackward(event);
            } else navigateToMonth(event, true, groupIndex);

            event.preventDefault();
            break;
        }

        case 'PageDown': {
            cellContent.tabIndex = '-1';
            if (event.shiftKey) {
                $fields.navigationState = { backward: false };
                navForward(event);
            } else navigateToMonth(event, false, groupIndex);

            event.preventDefault();
            break;
        }

        default:
            //no op
            break;
    }
}

function navigateToMonth(event, prev, groupIndex) {
    if (prev) {
        if (props.numberOfMonths === 1 || groupIndex === 0) {
            $fields.navigationState = { backward: true };
            navBackward(event);
        } else {
            let prevMonthContainer = $fields.overlay.children[groupIndex - 1];
            let cells = find(prevMonthContainer, 'table td span:not([data-p-disabled="true"]):not([data-p-ink="true"])');
            let focusCell = cells[cells.length - 1];

            focusCell.tabIndex = '0';
            focusCell.focus();
        }
    } else {
        if (props.numberOfMonths === 1 || groupIndex === props.numberOfMonths - 1) {
            $fields.navigationState = { backward: false };
            navForward(event);
        } else {
            let nextMonthContainer = $fields.overlay.children[groupIndex + 1];
            let focusCell = findSingle(nextMonthContainer, 'table td span:not([data-p-disabled="true"]):not([data-p-ink="true"])');

            focusCell.tabIndex = '0';
            focusCell.focus();
        }
    }
}

function onMonthCellKeydown(event, index) {
    const cell = event.currentTarget;

    switch (event.code) {
        case 'ArrowUp':

        case 'ArrowDown': {
            cell.tabIndex = '-1';
            var cells = cell.parentElement.children;
            var cellIndex = getIndex(cell);
            let nextCell = cells[event.code === 'ArrowDown' ? cellIndex + 3 : cellIndex - 3];

            if (nextCell) {
                nextCell.tabIndex = '0';
                nextCell.focus();
            }

            event.preventDefault();
            break;
        }

        case 'ArrowLeft': {
            cell.tabIndex = '-1';
            let prevCell = cell.previousElementSibling;

            if (prevCell) {
                prevCell.tabIndex = '0';
                prevCell.focus();
            } else {
                $fields.navigationState = { backward: true };
                navBackward(event);
            }

            event.preventDefault();
            break;
        }

        case 'ArrowRight': {
            cell.tabIndex = '-1';
            let nextCell = cell.nextElementSibling;

            if (nextCell) {
                nextCell.tabIndex = '0';
                nextCell.focus();
            } else {
                $fields.navigationState = { backward: false };
                navForward(event);
            }

            event.preventDefault();
            break;
        }

        case 'PageUp': {
            if (event.shiftKey) return;
            $fields.navigationState = { backward: true };
            navBackward(event);

            break;
        }

        case 'PageDown': {
            if (event.shiftKey) return;
            $fields.navigationState = { backward: false };
            navForward(event);

            break;
        }

        case 'Enter':
        case 'NumpadEnter':

        case 'Space': {
            onMonthSelect(event, index);
            event.preventDefault();
            break;
        }

        case 'Escape': {
            $state.overlayVisible = false;
            event.preventDefault();
            break;
        }

        case 'Tab': {
            trapFocus(event);
            break;
        }

        default:
            //no op
            break;
    }
}

function onYearCellKeydown(event, index) {
    const cell = event.currentTarget;

    switch (event.code) {
        case 'ArrowUp':

        case 'ArrowDown': {
            cell.tabIndex = '-1';
            var cells = cell.parentElement.children;
            var cellIndex = getIndex(cell);
            let nextCell = cells[event.code === 'ArrowDown' ? cellIndex + 2 : cellIndex - 2];

            if (nextCell) {
                nextCell.tabIndex = '0';
                nextCell.focus();
            }

            event.preventDefault();
            break;
        }

        case 'ArrowLeft': {
            cell.tabIndex = '-1';
            let prevCell = cell.previousElementSibling;

            if (prevCell) {
                prevCell.tabIndex = '0';
                prevCell.focus();
            } else {
                $fields.navigationState = { backward: true };
                navBackward(event);
            }

            event.preventDefault();
            break;
        }

        case 'ArrowRight': {
            cell.tabIndex = '-1';
            let nextCell = cell.nextElementSibling;

            if (nextCell) {
                nextCell.tabIndex = '0';
                nextCell.focus();
            } else {
                $fields.navigationState = { backward: false };
                navForward(event);
            }

            event.preventDefault();
            break;
        }

        case 'PageUp': {
            if (event.shiftKey) return;
            $fields.navigationState = { backward: true };
            navBackward(event);

            break;
        }

        case 'PageDown': {
            if (event.shiftKey) return;
            $fields.navigationState = { backward: false };
            navForward(event);

            break;
        }

        case 'Enter':
        case 'NumpadEnter':

        case 'Space': {
            onYearSelect(event, index);
            event.preventDefault();
            break;
        }

        case 'Escape': {
            $state.overlayVisible = false;
            event.preventDefault();
            break;
        }

        case 'Tab': {
            trapFocus(event);
            break;
        }

        default:
            //no op
            break;
    }
}

function updateFocus() {
    let cell;

    if ($fields.navigationState) {
        if ($fields.navigationState.button) {
            initFocusableCell();

            if ($fields.navigationState.backward) {
                $fields.previousButton && $fields.previousButton.focus();
            } else {
                $fields.nextButton && $fields.nextButton.focus();
            }
        } else {
            if ($fields.navigationState.backward) {
                let cells;

                if ($state.currentView === 'month') {
                    cells = find($fields.overlay, '[data-pc-section="monthview"] [data-pc-section="month"]:not([data-p-disabled="true"])');
                } else if ($state.currentView === 'year') {
                    cells = find($fields.overlay, '[data-pc-section="yearview"] [data-pc-section="year"]:not([data-p-disabled="true"])');
                } else {
                    cells = find($fields.overlay, 'table td span:not([data-p-disabled="true"]):not([data-p-ink="true"])');
                }

                if (cells && cells.length > 0) {
                    cell = cells[cells.length - 1];
                }
            } else {
                if ($state.currentView === 'month') {
                    cell = findSingle($fields.overlay, '[data-pc-section="monthview"] [data-pc-section="month"]:not([data-p-disabled="true"])');
                } else if ($state.currentView === 'year') {
                    cell = findSingle($fields.overlay, '[data-pc-section="yearview"] [data-pc-section="year"]:not([data-p-disabled="true"])');
                } else {
                    cell = findSingle($fields.overlay, 'table td span:not([data-p-disabled="true"]):not([data-p-ink="true"])');
                }
            }

            if (cell) {
                cell.tabIndex = '0';
                cell.focus();
            }
        }

        $fields.navigationState = null;
    } else {
        initFocusableCell();
    }
}

function initFocusableCell() {
    let cell;

    if ($state.currentView === 'month') {
        let cells = find($fields.overlay, '[data-pc-section="monthview"] [data-pc-section="month"]');
        let selectedCell = findSingle($fields.overlay, '[data-pc-section="monthview"] [data-pc-section="month"][data-p-selected="true"]');

        cells.forEach((cell) => (cell.tabIndex = -1));
        cell = selectedCell || cells[0];
    } else if ($state.currentView === 'year') {
        let cells = find($fields.overlay, '[data-pc-section="yearview"] [data-pc-section="year"]');
        let selectedCell = findSingle($fields.overlay, '[data-pc-section="yearview"] [data-pc-section="year"][data-p-selected="true"]');

        cells.forEach((cell) => (cell.tabIndex = -1));
        cell = selectedCell || cells[0];
    } else {
        cell = findSingle($fields.overlay, 'span[data-p-selected="true"]');

        if (!cell) {
            let todayCell = findSingle($fields.overlay, 'td[data-p-today="true"] span:not([data-p-disabled="true"]):not([data-p-ink="true"])');

            if (todayCell) cell = todayCell;
            else cell = findSingle($fields.overlay, '.p-datepicker-calendar td span:not([data-p-disabled="true"]):not([data-p-ink="true"])');
        }
    }

    if (cell) {
        cell.tabIndex = '0';

        if (!$fields.preventFocus && $fields.overlay && !$fields.overlay.contains(document.activeElement)) {
            cell.focus();
        }

        $fields.preventFocus = false;
    }
}

function trapFocus(event) {
    event.preventDefault();
    let focusableElements = getFocusableElements($fields.overlay);

    if (focusableElements && focusableElements.length > 0) {
        if (!document.activeElement) {
            focusableElements[0].focus();
        } else {
            let focusedIndex = focusableElements.indexOf(document.activeElement);

            if (event.shiftKey) {
                if (focusedIndex === -1 || focusedIndex === 0) focusableElements[focusableElements.length - 1].focus();
                else focusableElements[focusedIndex - 1].focus();
            } else {
                if (focusedIndex === -1) {
                    if (props.timeOnly) {
                        focusableElements[0].focus();
                    } else {
                        let elementIndex = focusableElements.findIndex((el) => el.tagName === 'SPAN');

                        if (elementIndex === -1) {
                            elementIndex = focusableElements.findIndex((el) => el.tagName === 'BUTTON');
                        }

                        if (elementIndex !== -1) {
                            focusableElements[elementIndex].focus();
                        } else {
                            focusableElements[0].focus();
                        }
                    }
                } else if (focusedIndex === focusableElements.length - 1) {
                    focusableElements[0].focus();
                } else {
                    focusableElements[focusedIndex + 1].focus();
                }
            }
        }
    }
}

function onContainerButtonKeydown(event) {
    switch (event.code) {
        case 'Tab':
            trapFocus(event);
            break;

        case 'Escape':
            $state.overlayVisible = false;
            event.preventDefault();
            break;

        default:
            //Noop
            break;
    }

    emit('keydown', event);
}

function onInput(event) {
    try {
        $fields.selectionStart = $fields.input.selectionStart;
        $fields.selectionEnd = $fields.input.selectionEnd;

        if ($refs.clearIcon?.$el?.style) {
            $refs.clearIcon.$el.style.display = isEmpty(event.target.value) ? 'none' : 'block';
        }

        let value = parseValue(event.target.value);

        if (isValidSelection(value)) {
            $fields.typeUpdate = true;
            updateModel(props.updateModelType === 'string' ? formatValue(value) : value);
            updateCurrentMetaData();
        }
    } catch (err) {
        /* NoOp */
    }

    emit('input', event);
}

function onInputClick() {
    if (props.showOnFocus && isEnabled() && !$state.overlayVisible) {
        $state.overlayVisible = true;
    }
}

function onFocus(event) {
    if (props.showOnFocus && isEnabled()) {
        $state.overlayVisible = true;
    }

    $state.focused = true;
    emit('focus', event);
}

function onBlur(event) {
    emit('blur', { originalEvent: event, value: event.target.value });
    formField.value.onBlur?.();

    $state.focused = false;
    event.target.value = formatValue($state.rawValue);

    if ($refs.clearIcon?.$el?.style) {
        $refs.clearIcon.$el.style.display = isEmpty(event.target.value) ? 'none' : 'block';
    }
}

function onKeyDown(event) {
    if (event.code === 'ArrowDown' && $fields.overlay) {
        trapFocus(event);
    } else if (event.code === 'ArrowDown' && !$fields.overlay) {
        $state.overlayVisible = true;
    } else if (event.code === 'Escape') {
        if ($state.overlayVisible) {
            $state.overlayVisible = false;
            event.preventDefault();
            event.stopPropagation();
        }
    } else if (event.code === 'Tab') {
        if ($fields.overlay) {
            getFocusableElements($fields.overlay).forEach((el) => (el.tabIndex = '-1'));
        }

        if ($state.overlayVisible) {
            $state.overlayVisible = false;
        }
    } else if (event.code === 'Enter') {
        if (props.manualInput && event.target.value !== null && event.target.value?.trim() !== '') {
            try {
                let value = parseValue(event.target.value);

                if (isValidSelection(value)) {
                    $state.overlayVisible = false;
                }
            } catch (err) {
                /* NoOp */
            }
        }

        emit('keydown', event);
    }
}

function overlayRef(el) {
    $fields.overlay = el;
}

function inputRef(el) {
    $fields.input = el ? el.$el : undefined;
}

function previousButtonRef(el) {
    $fields.previousButton = el ? el.$el : undefined;
}

function nextButtonRef(el) {
    $fields.nextButton = el ? el.$el : undefined;
}

function getMonthName(index) {
    return getPrimeVue().config.locale.monthNames[index];
}

function getYear(month) {
    return $state.currentView === 'month' ? $state.currentYear : month.year;
}

function onClearClick() {
    updateModel(null);
    $state.overlayVisible = false;
}

function onOverlayClick(event) {
    event.stopPropagation();

    if (!props.inline) {
        OverlayEventBus.emit('overlay-click', {
            originalEvent: event,
            target: $el.value
        });
    }
}

function onOverlayKeyDown(event) {
    switch (event.code) {
        case 'Escape':
            if (!props.inline) {
                $fields.input.focus();
                $state.overlayVisible = false;
                event.stopPropagation();
            }

            break;

        default:
            break;
    }
}

function onOverlayMouseUp(event) {
    onOverlayClick(event);
}

function createResponsiveStyle() {
    if (props.numberOfMonths > 1 && props.responsiveOptions && !isUnstyled.value) {
        if (!$fields.responsiveStyleElement) {
            $fields.responsiveStyleElement = document.createElement('style');
            $fields.responsiveStyleElement.type = 'text/css';
            setAttribute($fields.responsiveStyleElement, 'nonce', getPrimeVue()?.config?.csp?.nonce);
            document.body.appendChild($fields.responsiveStyleElement);
        }

        let innerHTML = '';

        if (props.responsiveOptions) {
            const comparer = localeComparator();
            let responsiveOptions = [...props.responsiveOptions].filter((o) => !!(o.breakpoint && o.numMonths)).sort((o1, o2) => -1 * comparer(o1.breakpoint, o2.breakpoint));

            for (let i = 0; i < responsiveOptions.length; i++) {
                let { breakpoint, numMonths } = responsiveOptions[i];
                let styles = `
                            .p-datepicker-panel[${$attrSelector}] .p-datepicker-calendar:nth-child(${numMonths}) .p-datepicker-next-button {
                                display: inline-flex;
                            }
                        `;

                for (let j = numMonths; j < props.numberOfMonths; j++) {
                    styles += `
                                .p-datepicker-panel[${$attrSelector}] .p-datepicker-calendar:nth-child(${j + 1}) {
                                    display: none;
                                }
                            `;
                }

                innerHTML += `
                            @media screen and (max-width: ${breakpoint}) {
                                ${styles}
                            }
                        `;
            }
        }

        $fields.responsiveStyleElement.innerHTML = innerHTML;
    }
}

function destroyResponsiveStyleElement() {
    if ($fields.responsiveStyleElement) {
        $fields.responsiveStyleElement.remove();
        $fields.responsiveStyleElement = null;
    }
}

function dayDataP(date) {
    return cn({
        today: date.today,
        'other-month': date.otherMonth,
        selected: isSelected(date),
        disabled: !date.selectable
    });
}

register({
    viewDate,
    inputFieldValue,
    months,
    weekDays,
    ticksTo1970,
    sundayIndex,
    datePattern,
    monthPickerValues,
    yearPickerValues,
    formattedCurrentHour,
    formattedCurrentMinute,
    formattedCurrentSecond,
    formattedCurrentTime,
    todayLabel,
    clearLabel,
    weekHeaderLabel,
    monthNames,
    prevButtonAriaLabel,
    nextButtonAriaLabel,
    switchViewButtonDisabled,
    isClearIconVisible,
    panelId,
    containerDataP,
    panelDataP,
    inputIconDataP,
    timePickerDataP,
    hourIncrementCallbacks,
    hourDecrementCallbacks,
    minuteIncrementCallbacks,
    minuteDecrementCallbacks,
    secondIncrementCallbacks,
    secondDecrementCallbacks,
    isSelected,
    isMonthSelected,
    isYearSelected,
    isDateEquals,
    isDateBetween,
    getFirstDayOfMonthIndex,
    getDaysCountInMonth,
    getDaysCountInPrevMonth,
    getPreviousMonthAndYear,
    getNextMonthAndYear,
    daylightSavingAdjust,
    isToday,
    isSelectable,
    onOverlayEnter,
    onOverlayEnterComplete,
    onOverlayAfterLeave,
    onOverlayLeave,
    onPrevButtonClick,
    onNextButtonClick,
    navBackward,
    navForward,
    decrementYear,
    decrementDecade,
    incrementYear,
    incrementDecade,
    getNavigatorAriaLabel,
    switchToMonthView,
    switchToYearView,
    isEnabled,
    updateCurrentTimeMeta,
    bindOutsideClickListener,
    unbindOutsideClickListener,
    bindScrollListener,
    unbindScrollListener,
    bindResizeListener,
    unbindResizeListener,
    bindMatchMediaListener,
    unbindMatchMediaListener,
    bindMatchMediaOrientationListener,
    unbindMatchMediaOrientationListener,
    isOutsideClicked,
    isNavIconClicked,
    alignOverlay,
    onButtonClick,
    isDateDisabled,
    isDayDisabled,
    onMonthDropdownChange,
    onYearDropdownChange,
    onDateSelect,
    selectDate,
    updateModel,
    shouldSelectDate,
    isSingleSelection,
    isRangeSelection,
    isMultipleSelection,
    formatValue,
    formatDateTime,
    formatDate,
    formatTime,
    onTodayButtonClick,
    onClearButtonClick,
    onTimePickerElementMouseDown,
    onTimePickerElementMouseUp,
    onTimePickerElementMouseLeave,
    onTimePickerElementKeyDown,
    onTimePickerElementKeyUp,
    repeat,
    convertTo24Hour,
    validateTime,
    incrementHour,
    decrementHour,
    incrementMinute,
    decrementMinute,
    incrementSecond,
    decrementSecond,
    updateModelTime,
    toggleAMPM,
    clearTimePickerTimer,
    onMonthSelect,
    onYearSelect,
    updateCurrentMetaData,
    isValidSelection,
    parseValue,
    safeParse,
    parseValueForComparison,
    parseDateTime,
    populateTime,
    parseTime,
    parseDate,
    getWeekNumber,
    onDateCellKeydown,
    navigateToMonth,
    onMonthCellKeydown,
    onYearCellKeydown,
    updateFocus,
    initFocusableCell,
    trapFocus,
    onContainerButtonKeydown,
    onInput,
    onInputClick,
    onFocus,
    onBlur,
    onKeyDown,
    overlayRef,
    inputRef,
    previousButtonRef,
    nextButtonRef,
    getMonthName,
    getYear,
    onClearClick,
    onOverlayClick,
    onOverlayKeyDown,
    onOverlayMouseUp,
    createResponsiveStyle,
    destroyResponsiveStyleElement,
    dayDataP,
    $fields
});

watch(
    () => props.modelValue,
    (newValue) => {
        $state.rawValue = typeof newValue === 'string' ? safeParse(newValue) : newValue;
        updateCurrentMetaData();

        if (!$fields.typeUpdate && !props.inline && $fields.input) {
            $fields.input.value = formatValue($state.rawValue);
        }

        $fields.typeUpdate = false;

        if ($refs.clearIcon?.$el?.style) {
            $refs.clearIcon.$el.style.display = isEmpty(newValue) ? 'none' : 'block';
        }
    },
    { immediate: true }
);
watch(
    () => props.showTime,
    () => {
        updateCurrentMetaData();
    }
);
watch(
    () => props.minDate,
    () => {
        updateCurrentMetaData();
    }
);
watch(
    () => props.maxDate,
    () => {
        updateCurrentMetaData();
    }
);
watch(
    () => months.value,
    () => {
        if ($fields.overlay) {
            if (!$state.focused) {
                if (props.inline) {
                    $fields.preventFocus = true;
                }

                setTimeout(updateFocus, 0);
            }
        }
    }
);
watch(
    () => props.numberOfMonths,
    () => {
        destroyResponsiveStyleElement();
        createResponsiveStyle();
    }
);
watch(
    () => props.responsiveOptions,
    () => {
        destroyResponsiveStyleElement();
        createResponsiveStyle();
    }
);
watch(
    () => $state.currentView,
    () => {
        Promise.resolve(null).then(() => alignOverlay());
    }
);
watch(
    () => props.view,
    (newValue) => {
        $state.currentView = newValue;
    }
);

finishSetup();

runSetupHook(() => {
    updateCurrentMetaData();
}, 'c');
onMounted(() => {
    createResponsiveStyle();
    bindMatchMediaListener();
    bindMatchMediaOrientationListener();

    if (props.inline) {
        if (!props.disabled) {
            $fields.preventFocus = true;
            initFocusableCell();
        }
    } else {
        $fields.input.value = inputFieldValue.value;

        if ($refs.clearIcon?.$el?.style) {
            $refs.clearIcon.$el.style.display = !$filled.value ? 'none' : 'block';
        }
    }
});
onUpdated(() => {
    if ($fields.overlay) {
        $fields.preventFocus = true;
        setTimeout(updateFocus, 0);
    }

    if ($fields.input && $fields.selectionStart != null && $fields.selectionEnd != null) {
        $fields.input.selectionStart = $fields.selectionStart;
        $fields.input.selectionEnd = $fields.selectionEnd;
        $fields.selectionStart = null;
        $fields.selectionEnd = null;
    }
});
onBeforeUnmount(() => {
    if ($fields.timePickerTimer) {
        clearTimeout($fields.timePickerTimer);
    }

    destroyResponsiveStyleElement();

    unbindOutsideClickListener();
    unbindResizeListener();
    unbindMatchMediaListener();
    unbindMatchMediaOrientationListener();

    if ($fields.scrollHandler) {
        $fields.scrollHandler.destroy();
        $fields.scrollHandler = null;
    }

    if ($fields.overlay && props.autoZIndex) {
        ZIndex.clear($fields.overlay);
    }

    OverlayRegistry.unregister($fields.overlay);
    $fields.overlay = null;
});
</script>
