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
    createTable($("#apdexTable"), {"supportsControllersDiscrimination": true, "overall": {"data": [0.9214285714285714, 1000, 3000, "Total"], "isController": false}, "titles": ["Apdex", "T (Toleration threshold)", "F (Frustration threshold)", "Label"], "items": [{"data": [1.0, 1000, 3000, "03 Windows-660"], "isController": false}, {"data": [1.0, 1000, 3000, "02 Microsoft 365"], "isController": true}, {"data": [0.5066666666666667, 1000, 3000, "04 Edge-708"], "isController": false}, {"data": [0.9133333333333333, 1000, 3000, "04 Edge-708-2"], "isController": false}, {"data": [0.9933333333333333, 1000, 3000, "01 Головна сторінка-536"], "isController": false}, {"data": [1.0, 1000, 3000, "01 Головна сторінка-566"], "isController": false}, {"data": [0.9933333333333333, 1000, 3000, "01 Головна сторінка"], "isController": true}, {"data": [1.0, 1000, 3000, "03 Windows"], "isController": true}, {"data": [0.5066666666666667, 1000, 3000, "04 Edge"], "isController": true}, {"data": [1.0, 1000, 3000, "02 Microsoft 365-647"], "isController": false}, {"data": [0.9866666666666667, 1000, 3000, "04 Edge-708-0"], "isController": false}, {"data": [1.0, 1000, 3000, "02 Microsoft 365-648"], "isController": false}, {"data": [1.0, 1000, 3000, "04 Edge-708-1"], "isController": false}, {"data": [1.0, 1000, 3000, "02 Microsoft 365-581"], "isController": false}]}, function(index, item){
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
    createTable($("#statisticsTable"), {"supportsControllersDiscrimination": true, "overall": {"data": ["Total", 750, 0, 0.0, 469.5373333333332, 21, 4246, 213.0, 1187.1, 1874.5499999999988, 2519.5400000000004, 8.720626024673559, 165.77427486177808, 12.315613263490809], "isController": false}, "titles": ["Label", "#Samples", "FAIL", "Error %", "Average", "Min", "Max", "Median", "90th pct", "95th pct", "99th pct", "Transactions/s", "Received", "Sent"], "items": [{"data": ["03 Windows-660", 75, 0, 0.0, 108.08, 86, 260, 98.0, 146.20000000000002, 169.4, 260.0, 1.0711990287795472, 26.209339070199242, 1.3438805523816324], "isController": false}, {"data": ["02 Microsoft 365", 75, 0, 0.0, 618.3199999999999, 367, 928, 594.0, 797.2000000000002, 869.2, 928.0, 1.0584549380451045, 75.88609216672782, 3.6946003582869964], "isController": true}, {"data": ["04 Edge-708", 75, 0, 0.0, 1901.7733333333335, 770, 4246, 1860.0, 2441.0, 2803.4, 4246.0, 1.04465554224587, 35.707605048820234, 3.706282797831295], "isController": false}, {"data": ["04 Edge-708-2", 75, 0, 0.0, 730.8666666666667, 24, 3107, 776.0, 1108.2, 1191.2, 3107.0, 1.0563677850080284, 34.511150402124, 1.189789237020761], "isController": false}, {"data": ["01 Головна сторінка-536", 75, 0, 0.0, 131.94666666666663, 53, 1070, 100.0, 224.80000000000013, 322.80000000000007, 1070.0, 1.0507144858503783, 25.650403211683948, 1.0472941913000842], "isController": false}, {"data": ["01 Головна сторінка-566", 75, 0, 0.0, 34.22666666666666, 21, 82, 29.0, 59.20000000000002, 68.60000000000001, 82.0, 1.0664770707429791, 1.2341555945609668, 1.3702425124422324], "isController": false}, {"data": ["01 Головна сторінка", 75, 0, 0.0, 166.17333333333337, 75, 1121, 135.0, 276.80000000000007, 359.40000000000015, 1121.0, 1.0496997858612438, 26.840372481595264, 2.3949693356450057], "isController": true}, {"data": ["03 Windows", 75, 0, 0.0, 108.08, 86, 260, 98.0, 146.20000000000002, 169.4, 260.0, 1.0711378340164812, 26.207841800082832, 1.3438037800454161], "isController": true}, {"data": ["04 Edge", 75, 0, 0.0, 1901.7733333333335, 770, 4246, 1860.0, 2441.0, 2803.4, 4246.0, 1.0448592922819726, 35.71456947443578, 3.707005672715241], "isController": true}, {"data": ["02 Microsoft 365-647", 75, 0, 0.0, 141.34666666666664, 68, 443, 116.0, 209.4, 230.60000000000014, 443.0, 1.0667652831906238, 3.4827802970230137, 1.3233862285935767], "isController": false}, {"data": ["04 Edge-708-0", 75, 0, 0.0, 633.2666666666667, 188, 2497, 631.0, 792.2, 948.2000000000002, 2497.0, 1.064826646221995, 0.9286037061291422, 1.4062505545972117], "isController": false}, {"data": ["02 Microsoft 365-648", 75, 0, 0.0, 219.66666666666663, 138, 382, 202.0, 291.0, 311.8, 382.0, 1.0667956304050978, 7.554538259736288, 1.0556831759217113], "isController": false}, {"data": ["04 Edge-708-1", 75, 0, 0.0, 536.8933333333332, 149, 866, 563.0, 730.4000000000001, 760.8000000000001, 866.0, 1.0665680683741237, 0.6820897223723318, 1.1741970075655228], "isController": false}, {"data": ["02 Microsoft 365-581", 75, 0, 0.0, 257.30666666666656, 128, 466, 271.0, 338.80000000000007, 387.8000000000002, 466.0, 1.0629854300130392, 65.21291044524916, 1.3398045524122684], "isController": false}]}, function(index, item){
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
    createTable($("#top5ErrorsBySamplerTable"), {"supportsControllersDiscrimination": false, "overall": {"data": ["Total", 750, 0, "", "", "", "", "", "", "", "", "", ""], "isController": false}, "titles": ["Sample", "#Samples", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors", "Error", "#Errors"], "items": [{"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}, {"data": [], "isController": false}]}, function(index, item){
        return item;
    }, [[0, 0]], 0);

});
