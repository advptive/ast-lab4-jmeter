/*
   Licensed to the Apache Software Foundation (ASF) under one or more
   contributor license agreements.  See the NOTICE file distributed with
   this work for additional information regarding copyright ownership.
   The ASF licenses this file to You under the Apache License, Version 2.0
   (the "License"); you may not use this file except in compliance with
   the License.  You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.
*/
var showControllersOnly = true;
var seriesFilter = "^0\d [^-]*(-Aggregated)?$";
var filtersOnlySampleSeries = true;

/*
 * Add header in statistics table to group metrics by category
 * format
 *
 */
function summaryTableHeader(header) {
    var newRow = header.insertRow(-1);
    newRow.className = "tablesorter-no-sort";
    var cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Requests";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 3;
    cell.innerHTML = "Executions";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 7;
    cell.innerHTML = "Response Times (ms)";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 1;
    cell.innerHTML = "Throughput";
    newRow.appendChild(cell);

    cell = document.createElement('th');
    cell.setAttribute("data-sorter", false);
    cell.colSpan = 2;
    cell.innerHTML = "Network (KB/sec)";
    newRow.appendChild(cell);
}

/*
 * Populates the table identified by id parameter with the specified data and
 * format
 *
 */
function createTable(table, info, formatter, defaultSorts, seriesIndex, headerCreator) {
    var tableRef = table[0];

    // Create header and populate it with data.titles array
    var header = tableRef.createTHead();

    // Call callback is available
    if(headerCreator) {
        headerCreator(header);
    }

    var newRow = header.insertRow(-1);
    for (var index = 0; index < info.titles.length; index++) {
        var cell = document.createElement('th');
        cell.innerHTML = info.titles[index];
        newRow.appendChild(cell);
    }

    var tBody;

    // Create overall body if defined
    if(info.overall){
        tBody = document.createElement('tbody');
        tBody.className = "tablesorter-no-sort";
        tableRef.appendChild(tBody);
        var newRow = tBody.insertRow(-1);
        var data = info.overall.data;
        for(var index=0;index < data.length; index++){
            var cell = newRow.insertCell(-1);
            cell.innerHTML = formatter ? formatter(index, data[index]): data[index];
        }
    }

    // Create regular body
    tBody = document.createElement('tbody');
    tableRef.appendChild(tBody);

    var regexp;
    if(seriesFilter) {
        regexp = new RegExp(seriesFilter, 'i');
    }
    // Populate body with data.items array
    for(var index=0; index < info.items.length; index++){
        var item = info.items[index];
        if((!regexp || filtersOnlySampleSeries && !info.supportsControllersDiscrimination || regexp.test(item.data[seriesIndex]))
                &&
                (!showControllersOnly || !info.supportsControllersDiscrimination || item.isController)){
            if(item.data.length > 0) {
                var newRow = tBody.insertRow(-1);
                for(var col=0; col < item.data.length; col++){
                    var cell = newRow.insertCell(-1);
                    cell.innerHTML = formatter ? formatter(col, item.data[col]) : item.data[col];
                }
            }
        }
    }

    // Add support of columns sort
    table.tablesorter({sortList : defaultSorts});
}

$(document).ready(function() {

    // Customize table sorter default options
    $.extend( $.tablesorter.defaults, {
        theme: 'blue',
        cssInfoBlock: "tablesorter-no-sort",
        widthFixed: true,
        widgets: ['zebra']
    });

    var data = {"OkPercent": 100.0, "KoPercent": 0.0};
    var dataset = [
        {
            "label" : "FAIL",
            "data" : data.KoPercent,
            "color" : "#FF6347"
        },
        {
            "label" : "PASS",
            "data" : data.OkPercent,
            "color" : "#9ACD32"
        }];
    $.plot($("#flot-requests-summary"), dataset, {
        series : {
            pie : {
                show : true,
                radius : 1,
                label : {
                    show : true,
                    radius : 3 / 4,
                    formatter : function(label, series) {
                        return '<div style="font-size:8pt;text-align:center;padding:2px;color:white;">'
                            + label
                            + '<br/>'
                            + Math.round10(series.percent, -2)
                            + '%</div>';
                    },
                    background : {
                        opacity : 0.5,
                        color : '#000'
                    }
                }
            }
        },
        legend : {
            show : true
        }
    });

    // Creates APDEX table
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.9226190476190477, 1000, 3000, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 1000, 3000, "03 Windows-660"], "isController": false}, {"data": [0.9666666666666667, 1000, 3000, "02 Microsoft 365"], "isController": true}, {"data": [0.5166666666666667, 1000, 3000, "04 Edge-708"], "isController": false}, {"data": [0.95, 1000, 3000, "04 Edge-708-2"], "isController": false}, {"data": [0.9833333333333333, 1000, 3000, "01 Головна сторінка-536"], "isController": false}, {"data": [1.0, 1000, 3000, "01 Головна сторінка-566"], "isController": false}, {"data": [0.9833333333333333, 1000, 3000, "01 Головна сторінка"], "isController": true}, {"data": [1.0, 1000, 3000, "03 Windows"], "isController": true}, {"data": [0.5166666666666667, 1000, 3000, "04 Edge"], "isController": true}, {"data": [1.0, 1000, 3000, "02 Microsoft 365-647"], "isController": false}, {"data": [1.0, 1000, 3000, "04 Edge-708-0"], "isController": false}, {"data": [1.0, 1000, 3000, "02 Microsoft 365-648"], "isController": false}, {"data": [1.0, 1000, 3000, "04 Edge-708-1"], "isController": false}, {"data": [1.0, 1000, 3000, "02 Microsoft 365-581"], "isController": false}]}, function(index, item){
        switch(index){
            case 0:
                item = item.toFixed(3);
                break;
            case 1:
            case 2:
                item = formatDuration(item);
                break;
        }
        return item;
    }, [[0, 0]], 3);

    // Create statistics table
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 300, 0, 0.0, 440.5500000000001, 22, 2698, 235.0, 1111.3000000000009, 1796.85, 2280.3400000000006, 4.516643832522846, 85.86026715477784, 6.378583204107134], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["03 Windows-660", 30, 0, 0.0, 104.56666666666668, 86, 263, 92.0, 134.70000000000002, 203.04999999999993, 263.0, 0.6001560405705484, 14.684208519214994, 0.7529301368355772], "isController": false}, {"data": ["02 Microsoft 365", 30, 0, 0.0, 662.4, 419, 1112, 611.0, 981.3000000000001, 1054.8, 1112.0, 0.588154567020213, 42.17024210525026, 2.052988744191974], "isController": true}, {"data": ["04 Edge-708", 30, 0, 0.0, 1732.3333333333335, 913, 2698, 1795.5, 2274.4, 2611.1, 2698.0, 0.5808775122952406, 19.85457111271928, 2.0608671896177824], "isController": false}, {"data": ["04 Edge-708-2", 30, 0, 0.0, 652.2666666666668, 28, 1298, 683.0, 1000.9, 1290.3, 1298.0, 0.5948132286462051, 19.432095099482513, 0.6699393786184471], "isController": false}, {"data": ["01 Головна сторінка-536", 30, 0, 0.0, 131.13333333333333, 53, 1309, 71.0, 181.10000000000005, 724.3499999999992, 1309.0, 0.5794973826034886, 14.147319402055285, 0.5776109978944929], "isController": false}, {"data": ["01 Головна сторінка-566", 30, 0, 0.0, 43.86666666666667, 22, 195, 28.5, 73.20000000000002, 162.54999999999995, 195.0, 0.5939182768451061, 0.6872980059193855, 0.7630844527043079], "isController": false}, {"data": ["01 Головна сторінка", 30, 0, 0.0, 174.99999999999997, 79, 1336, 122.5, 277.1000000000001, 756.8499999999992, 1336.0, 0.5781572202200852, 14.783660795158896, 1.3191093608471929], "isController": true}, {"data": ["03 Windows", 30, 0, 0.0, 104.56666666666668, 86, 263, 92.0, 134.70000000000002, 203.04999999999993, 263.0, 0.6001560405705484, 14.684208519214994, 0.7529301368355772], "isController": true}, {"data": ["04 Edge", 30, 0, 0.0, 1732.3333333333335, 913, 2698, 1795.5, 2274.4, 2611.1, 2698.0, 0.5808212812917466, 19.852649119813748, 2.0606676903641747], "isController": true}, {"data": ["02 Microsoft 365-647", 30, 0, 0.0, 118.73333333333332, 69, 185, 104.0, 175.8, 182.25, 185.0, 0.5976452776062314, 1.9511211763153176, 0.74141476333247], "isController": false}, {"data": ["04 Edge-708-0", 30, 0, 0.0, 550.9666666666667, 192, 894, 545.0, 725.6, 807.6499999999999, 894.0, 0.5979669124975084, 0.5214691922463623, 0.7896978398445286], "isController": false}, {"data": ["02 Microsoft 365-648", 30, 0, 0.0, 247.7000000000001, 172, 446, 235.0, 332.3, 384.94999999999993, 446.0, 0.5975500448162533, 4.2292615899810775, 0.5913255651827507], "isController": false}, {"data": ["04 Edge-708-1", 30, 0, 0.0, 527.9666666666667, 133, 780, 567.0, 769.9000000000001, 777.8, 780.0, 0.597597657417183, 0.38186334684568035, 0.6579021085237345], "isController": false}, {"data": ["02 Microsoft 365-581", 30, 0, 0.0, 295.9666666666667, 161, 636, 277.5, 497.50000000000006, 561.7499999999999, 636.0, 0.5912029008355667, 36.274377882114145, 0.7451619895948289], "isController": false}]}, function(index, item){
        switch(index){
            // Errors pct
            case 3:
                item = item.toFixed(2) + '%';
                break;
            // Mean
            case 4:
            // Mean
            case 7:
            // Median
            case 8:
            // Percentile 1
            case 9:
            // Percentile 2
            case 10:
            // Percentile 3
            case 11:
            // Throughput
            case 12:
            // Kbytes/s
            case 13:
            // Sent Kbytes/s
                item = item.toFixed(2);
                break;
        }
        return item;
    }, [[0, 0]], 0, summaryTableHeader);

    // Create error table
    createTable($("#errorsTable"), {"supportsControllersDiscrimination": false, "titles": ["Type of error", "Number of errors", "% in errors", "% in all samples"], "items": []}, function(index, item){
        switch(index){
            case 2:
            case 3:
                item = item.toFixed(2) + '%';
                break;
        }
        return item;
    }, [[1, 1]]);

        // Create top5 errors by sampler
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 300, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
