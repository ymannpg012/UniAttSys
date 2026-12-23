import { formatDateToday, getYear, getMonth, getDay, zerofyNumber } from "/scripts/common/tools.js";

export function launchCalendarCreation(response, displayNode, userId){
	
		const cycles = JSON.parse(response.cycleDates);
		const cycleDuration = response.cycleDuration;

		//deletePeriodDisplayNode(displayNode);
		//displayPeriodNode(displayNode);
		
		console.log(response);
		console.log(cycles);
		
		displayAllPeriodsInDropdown(cycles, displayNode);
		displayPeriodForCurrentDate(cycles, displayNode);		
		displayCycleValues();
		
		let cycleRange = takePeriodStartAndEnd(displayNode);

		fetchTimeList(cycleRange.cycleStart, cycleRange.cycleEnd, cycleDuration, userId);
		
}


function displayPeriodForCurrentDate(cycles, displayNode){
	
	let transformedDate = formatDateToday();
	
	displayNode.val(getEndAndStartOfPeriodForCurrentdate(cycles, transformedDate));
	
}


function getEndAndStartOfPeriodForCurrentdate(cycles, transformedDate){
	
	for(const data of cycles){
										
		if(getMonth(data.cycleStart) <= getMonth(transformedDate) &&  getMonth(data.cycleEnd) >= getMonth(transformedDate)){
											
			return JSON.stringify({
								    cycleStart: data.cycleStart,
								    cycleEnd: data.cycleEnd
								   })		
				
		}
										
	}
}

function displayAllPeriodsInDropdown(cycles, displayNode){
	
	//display the Object's values individually as options 
	
	//displayNode.options.length = 0;
	
	cycles.forEach(cycle => {
		displayNode.append(
			`<option value='{"cycleStart":"${cycle.cycleStart}","cycleEnd":"${cycle.cycleEnd}"}'>${cycle.index}</option>`
		);
	});
	
}

export function takePeriodStartAndEnd(displayNode){
	
	if(displayNode == undefined || displayNode == null){
		
		displayNode = $('#test');
		
	}
	
	var cycleRange = JSON.parse(displayNode.val());
	
	
	return cycleRange;
	
}

export function displayCycleValues(){
	$('#values').text($('#test').val());
}

export function fetchTimeList(cycleStart, cycleEnd, cycleDuration, userId){
	
	console.log(cycleEnd)
	
	let lowerCycleEnd = convertCycleEndToLowerLimit(cycleEnd);
	
	console.log(lowerCycleEnd)
	console.log(cycleStart)
	
	$.ajax({
		url: "/payroll/map",
		type: 'POST',
		data:{
			startDay: cycleStart,
			endDay: lowerCycleEnd,
			userId: userId
		},
		success: function(response){
			
			console.log(response);
			
			const cycleParam = takeCycleParameters(cycleStart, cycleEnd);
			
			createCalendarTable(cycleStart, cycleEnd, cycleParam, response, cycleDuration);
			
		},
		error: function(response){
			console.log(response);	
		}
	})
	
}

function convertCycleEndToLowerLimit(cycleEnd){
	
	let cycleEndYear = Number(cycleEnd.split('-')[0]);
	let cycleEndMonth = Number(cycleEnd.split('-')[1]);
	let cycleEndDay = Number(cycleEnd.split('-')[2]) + 1;
	
	let decemberValue = 12;
	let octoberValue = 10;
	
	let currentMonthMaxDays = new Date(cycleEndYear, cycleEndMonth, 0).getDate();
	
	if(cycleEndDay > currentMonthMaxDays){
		
		cycleEndMonth = cycleEndMonth + 1
		
		if(cycleEndMonth < octoberValue){
			cycleEndMonth = zerofyNumber(cycleEndMonth); 
		}
		
		if(cycleEndMonth > decemberValue){
			cycleEndMonth = zerofyNumber(1);
		}
		
		cycleEndDay = zerofyNumber(1);
		
	}else{
		cycleEndMonth = cycleEnd.split('-')[1];
	}
	
	if(cycleEndDay < 10 && cycleEndDay !== "01"){
		cycleEndDay = zerofyNumber(cycleEndDay);
	}
	
	console.log(currentMonthMaxDays)
	
	return cycleEndYear + '-' + cycleEndMonth + '-' + cycleEndDay; 
}


function takeCycleParameters(cycleStartDate, cycleEndDate){
	
	let maxDays = new Date(getYear(cycleStartDate), getMonth(cycleStartDate), 0).getDate();
	
	return {
		startRangeMonth: getMonth(cycleStartDate),
		endRangeMonth: getMonth(cycleEndDate),
		startRangeDay: getDay(cycleStartDate),
		endRangeDay: getDay(cycleEndDate),
		startRangeYear: getYear(cycleStartDate),
		maxDays: maxDays
	}
}

let passedMaxDays;

function createCalendarTable(cycleStart, cycleEnd, cycleParams, days, cycleDuration){
	
	$('#dates').empty();
	passedMaxDays = false;
	let isFebruaryBetweenRange;
	const typicalMaxCycleDurationInDays = 31;
	
	getMonth(cycleEnd) == 3 && getMonth(cycleStart) == 1 ? isFebruaryBetweenRange = true : isFebruaryBetweenRange = false;
	
	if(cycleDuration > typicalMaxCycleDurationInDays){
		
		mapMultiMonthCalendar(cycleStart, cycleEnd, cycleParams, days);
		return;
	}
	
	if(isFebruaryBetweenRange){
				
		mapMonthFebruaryBetweenRange(cycleParams, days);
				
	}else if(cycleParams.startRangeDay == 1 && cycleParams.endRangeDay == cycleDuration || cycleParams.startRangeMonth == cycleParams.endRangeMonth){
				
		mapMonthCalendar(cycleParams, days);
						
	}else{
							
		mapMonthRangeCalendar(cycleParams, days);
						
	}
	
}

function mapMultiMonthCalendar(cycleStart, cycleEnd, cycleParams, days){
	
	const months = [];
	const startCycleMonth = getMonth(cycleStart);
	const endCycleMonth = getMonth(cycleEnd);
			
	for(let loopIndex = Number(startCycleMonth); loopIndex <= endCycleMonth; loopIndex++){
				
		months.push(loopIndex);
				
	}
			
	for(let i = 0; i <= months.length; i++){
				
		let currentMonth = months[i];
		let currentMonthMaxDays = new Date(cycleParams.startRangeYear, currentMonth, 0).getDate();
				
		let dayIndex = 0;
				
		if(currentMonth == startCycleMonth){
					
			for(let cycleIndex = cycleParams.startRangeDay; cycleIndex <= currentMonthMaxDays; cycleIndex++){
				dayIndex = takeTableIndexValue(dayIndex, days, cycleIndex, cycleParams);
			}
					
		}else if(currentMonth != months[months.length - 1]){
					
			for(let cycleIndex = 1; cycleIndex <= currentMonthMaxDays; cycleIndex++){
				dayIndex = takeTableIndexValue(dayIndex, days, cycleIndex, cycleParams);
			}
								
		}else{
					
			for(let cycleIndex = 1; cycleIndex <= cycleParams.endRangeDay; cycleIndex++){
					dayIndex = takeTableIndexValue(dayIndex, days, cycleIndex, cycleParams);
			}
					
		}
				
				
	}
}

function mapMonthFebruaryBetweenRange(cycleParams, days){
	
	let dayIndex = 0;
	let i, j, k;
	
	let februaryMaxDays = new Date(cycleParams.startRangeYear, 2, 0).getDate();
	
	for(i = cycleParams.startRangeDay; i <= cycleParams.maxDays; i++){
				
		dayIndex = takeTableIndexValue(dayIndex, days, i, cycleParams);
				
		if(i == cycleParams.maxDays){
								
			for(j = 1; j <= februaryMaxDays; j++){
											
				dayIndex = takeTableIndexValue(dayIndex, days, j, cycleParams);
						
				if(j == februaryMaxDays){
																				
					for(k = 1; k <= cycleParams.endRangeDay; k++){
																							
						dayIndex = takeTableIndexValue(dayIndex, days, k, cycleParams);
								
					}
				}
			}
						
		}
				
	}
}

function mapMonthCalendar(cycleParams, days){
	
	let dayIndex = 0;
	
	for(let j = cycleParams.startRangeDay; j <= cycleParams.endRangeDay; j++){
											
		dayIndex = takeTableIndexValue(dayIndex, days, j, cycleParams);	
		
	}
}

function mapMonthRangeCalendar(cycleParams, days){
	
	let dayIndex = 0;
	
	for(let i = cycleParams.startRangeDay; i <= cycleParams.maxDays; i++){
			
		dayIndex = takeTableIndexValue(dayIndex, days, i, cycleParams);
			
		if(i == cycleParams.maxDays && cycleParams.maxDays != cycleParams.endRangeDay && i != cycleParams.endRangeDay){
							
			for(let j = 1; j <= cycleParams.endRangeDay; j++){
										
				dayIndex = takeTableIndexValue(dayIndex, days, j, cycleParams);
			}
		}
			
	}
	
}



function takeDayOfWeek(cycleParams, day){
	
	let parsedMonth = cycleParams.startRangeMonth - 1;
	
	if(passedMaxDays){
		parsedMonth = cycleParams.startRangeMonth;
	}
	
	if(day === cycleParams.maxDays){
			passedMaxDays = true;
	}
	
	let date = new Date(cycleParams.startRangeYear, parsedMonth, day)
	
	let dayOfWeek = date.toLocaleDateString('en-US', { weekday: 'short' });
	
	return dayOfWeek;
}

function takeTableIndexValue(dayIndex, days, i, cycleParams){
	
	if(days[dayIndex] !== undefined && i === getDay(days[dayIndex].date)){
		
		let dayOfWeek = takeDayOfWeek(cycleParams, i);
		displayNotNullTime(i, days[dayIndex], dayOfWeek);
		dayIndex++;
	
	}else{
		
		let dayOfWeek = takeDayOfWeek(cycleParams, i);
		displayNullTime(i, dayOfWeek);
	
	}
	
	return dayIndex;
}

function displayNotNullTime(index, day, dayOfWeek){
	
	if(day.timeOut !== null){
		
		$('#dates').append(`
						<tr>
							<td>${dayOfWeek}</td>
							<td>${index}</td>
							<td class="data">${day.timeIn}</td>
							<td class="data">${day.timeOut}</td>
						</tr>			
					`)
	}else{
		
		$('#dates').append(`
						<tr>
							<td>${dayOfWeek}</td>
							<td>${index}</td>
							<td class="data">${day.timeIn}</td>
							<td class="data"></td>
						</tr>			
					`)
	}
	
}

function displayNullTime(index, dayOfWeek){
	
	$('#dates').append(`
						<tr>
							<td>${dayOfWeek}</td>
							<td>${index}</td>
							<td class="data"></td>
							<td class="data"></td>
						</tr>		
					`)
					
}

/**
 
function displayPeriodNode(displayNode){
	
	console.log(displayNode)
	
	$("#contain_period").append(`
									<select id=${displayNode}><select>
								`)
	
}

function deletePeriodDisplayNode(displayNode){
	
	let thisDisplayNode = '#' + displayNode;
	
	console.log(thisDisplayNode)
	
	$("#label").remove();
	$(thisDisplayNode).remove();
	
}
**/

